"""Farmer Credit Category model — a LightGBM classifier (ONNX) trained by a
teammate outside this app, predicting Poor/Average/Best from ~41 binary
practice indicators. Kept deliberately separate from `engine.py`'s rule-based
Repayment Confidence Score: this is a learned model over a different (and
only partially overlapping) field schema, not a replacement for it.

Two consumers, both stateless reads of module-level state built once at
import time:
  - `predict(field_inputs)` — on-demand inference for the "Try It" surface.
  - `TEST_SET_RESULT` — precomputed predictions + accuracy over the
    teammate's synthetic held-out test set, for the "Model Performance" surface.
"""

import csv
import json
import os
from collections import Counter

import numpy as np
import onnxruntime as rt

BASE_DIR = os.path.join(os.path.dirname(__file__), "ml_assets")

with open(os.path.join(BASE_DIR, "all_fields.json")) as f:
    ALL_FIELDS: list[str] = json.load(f)

with open(os.path.join(BASE_DIR, "marks_schema.json")) as f:
    MARKS_SCHEMA: dict[str, dict[str, int]] = json.load(f)

SESSION = rt.InferenceSession(os.path.join(BASE_DIR, "farmer_credit_lgbm.onnx"))
INPUT_NAME = SESSION.get_inputs()[0].name

CLASSES = ["Average", "Best", "Poor"]

MIN_PILLAR_COVERAGE = 0.5

PILLAR_LABELS = {
    "farm_details": "Farm Details",
    "pond_prep": "Pond Preparation",
    "stocking": "Stocking",
    "harvest": "Harvest",
    "behaviour": "Behaviour",
    "financial": "Financial",
}

# Sample "good farmer" placeholder values shown pre-filled in the on-demand
# form — every field defaults to 1 (present/compliant) so the reliability
# gate passes out of the box and the sample is obviously a stand-in, not real
# farmer data.
DEFAULT_FIELD_VALUES: dict[str, float] = {field: 1.0 for field in ALL_FIELDS}

# Per-field follow-up input shown in the on-demand form when a field is
# answered "Yes" — sourced from the teammate's field-collection spec
# (tmp/input_details.csv). These are captured for UI realism only: the ONNX
# model only ever consumes the 0/1 Yes/No/Unknown answer above, it has no
# input slot for a photo, a number, or free text, so none of this reaches
# `predict()`. Fields with no entry here (fish_health_check,
# monthly_growth_lime_fert_net_probiotic) have no follow-up in the source doc.
SECONDARY_INPUTS: dict[str, dict] = {
    "farmer_registration_nfdp": {"type": "text", "label": "NFDP ID"},
    "fpo_fpl_association": {"type": "text", "label": "Registration No. of FPO/FPC"},
    "farm_pond_size": {"type": "number", "label": "Pond size", "unit": "Sq. Meters"},
    "farm_dykes_scientific": {"type": "photo", "label": "Upload photo"},
    "integrated_farming": {
        "type": "multiselect",
        "label": "Livestock integrated",
        "options": ["Cow", "Pig", "Chicken", "Duck", "Goat"],
    },
    "electric_solar_connection": {"type": "photo", "label": "Upload photo"},
    "aerators": {"type": "photo", "label": "Upload photo"},
    "monitoring_record_keeping": {"type": "photo", "label": "Upload photo"},
    "draining": {"type": "photo", "label": "Upload photo"},
    "desilting_drying": {"type": "photo", "label": "Upload photo"},
    "predator_weed_eradication": {"type": "photo", "label": "Upload photo"},
    "liming": {"type": "number", "label": "Amount", "unit": "Kg"},
    "fertilizing": {"type": "number", "label": "Amount", "unit": "Kg"},
    "water_quality_measure": {
        "type": "group",
        "label": "Water quality readings",
        "fields": ["pH", "DO", "NH3", "Temperature"],
    },
    "biosecurity_bird_netting": {"type": "photo", "label": "Upload photo"},
    "biosecurity_farm_fence": {"type": "photo", "label": "Upload photo"},
    "seed_source_hatchery": {"type": "text", "label": "Hatchery name"},
    "stocking_density": {"type": "number", "label": "Density", "unit": "fish"},
    "stocking_weight": {"type": "number", "label": "Weight", "unit": "kg"},
    "stocking_species_composition": {"type": "text", "label": "Species mix (% breakdown)"},
    "seed_size_cm": {"type": "number", "label": "Seed size", "unit": "cm"},
    "seed_weight": {"type": "number", "label": "Seed weight", "unit": "gms"},
    "purchase_receipt": {"type": "photo", "label": "Upload photo"},
    "quantity_harvested_kg": {"type": "number", "label": "Quantity harvested", "unit": "Kg"},
    "species_number": {"type": "number", "label": "Species count", "unit": "fish"},
    "species_weight": {"type": "number", "label": "Species weight", "unit": "kg"},
    "harvest_species_composition": {"type": "text", "label": "Species mix (% breakdown)"},
    "farm_gate_amount": {"type": "text", "label": "Transaction details"},
    "feeding_material": {"type": "dropdown", "label": "Feed type", "options": ["Farm Made", "Commercial"]},
    "feeding_freq": {"type": "dropdown", "label": "Times per day", "options": ["1", "2", "3"]},
    "feed_quantity_used": {"type": "number", "label": "Quantity used", "unit": "Kg"},
    "aeration_hours": {"type": "number", "label": "Duration", "unit": "hours"},
    "weekly_water_quality": {
        "type": "group",
        "label": "Water quality readings",
        "fields": ["pH", "DO", "NH3", "Temperature"],
    },
    "income_ledger_maintained": {"type": "photo", "label": "Upload photo"},
    "expense_ledger_maintained": {"type": "photo", "label": "Upload photo"},
    "feed_seed_purchase_records": {"type": "photo", "label": "Upload photo"},
    "sales_records": {"type": "photo", "label": "Upload photo"},
    "digital_receipts_uploaded": {"type": "photo", "label": "Upload photo"},
    "cash_flow_transparency": {"type": "photo", "label": "Upload photo"},
}

# Fields present in the field-collection spec that have no Yes/No/Unknown
# counterpart at all (plain dates) and aren't among the model's 41 inputs
# either. Shown as standalone pickers in their pillar for realism only.
EXTRA_FIELDS: dict[str, list[dict]] = {
    "stocking": [{"name": "stockingDate", "label": "Date of Stocking"}],
    "harvest": [{"name": "harvestDate", "label": "Date of Harvest"}],
}


def _field_label(name: str) -> str:
    return name.replace("_", " ").capitalize()


def get_schema() -> list[dict]:
    return [
        {
            "pillar": pillar,
            "label": PILLAR_LABELS.get(pillar, pillar),
            "fields": [
                {
                    "name": name,
                    "label": _field_label(name),
                    "default": DEFAULT_FIELD_VALUES[name],
                    "secondaryInput": SECONDARY_INPUTS.get(name),
                }
                for name in fields
            ],
            "extraFields": EXTRA_FIELDS.get(pillar, []),
        }
        for pillar, fields in MARKS_SCHEMA.items()
    ]


def pillar_coverage(field_inputs: dict) -> dict[str, float]:
    coverage = {}
    for pillar, fields in MARKS_SCHEMA.items():
        field_names = list(fields.keys())
        provided = sum(1 for f in field_names if f in field_inputs)
        coverage[pillar] = provided / len(field_names)
    return coverage


def predict(field_inputs: dict) -> dict:
    field_inputs = {
        k: v for k, v in field_inputs.items()
        if k in ALL_FIELDS and v in (0, 1, 0.0, 1.0, True, False)
    }

    row = np.array([[field_inputs.get(f, np.nan) for f in ALL_FIELDS]], dtype=np.float32)
    pred_label, proba = SESSION.run(None, {INPUT_NAME: row})
    proba_dict = {c: round(float(p), 4) for c, p in zip(CLASSES, proba[0])}

    coverage = pillar_coverage(field_inputs)
    weak_pillars = [PILLAR_LABELS.get(p, p) for p, c in coverage.items() if c < MIN_PILLAR_COVERAGE]

    if weak_pillars:
        confidence_note = f"Not reliable — missing data in: {', '.join(weak_pillars)}"
        reliable = False
    else:
        confidence_note = "Reliable prediction — all pillars sufficiently covered"
        reliable = True

    return {
        "predictedCategory": str(pred_label[0]),
        "predictionProbabilities": proba_dict,
        "predictionReliable": reliable,
        "predictionConfidence": confidence_note,
        "pillarCoverage": {k: round(v, 2) for k, v in coverage.items()},
    }


def _load_test_set() -> list[dict]:
    path = os.path.join(BASE_DIR, "synthetic_test_set.csv")
    rows = []
    with open(path, newline="") as f:
        for raw in csv.DictReader(f):
            field_inputs = {}
            for name in ALL_FIELDS:
                value = raw.get(name, "")
                if value in ("", None):
                    continue
                field_inputs[name] = float(value)
            rows.append(
                {
                    "farmerId": raw["farmer_id"],
                    "actualCategory": raw["category"],
                    "fieldInputs": field_inputs,
                }
            )
    return rows


def _compute_test_set_result() -> dict:
    rows = _load_test_set()
    result_rows = []
    confusion: dict[str, Counter] = {c: Counter() for c in CLASSES}
    correct = 0

    for row in rows:
        prediction = predict(row["fieldInputs"])
        actual = row["actualCategory"]
        predicted = prediction["predictedCategory"]
        is_correct = actual == predicted
        if is_correct:
            correct += 1
        if actual in confusion:
            confusion[actual][predicted] += 1

        result_rows.append(
            {
                "farmerId": row["farmerId"],
                "actualCategory": actual,
                "predictedCategory": predicted,
                "correct": is_correct,
                "predictionProbabilities": prediction["predictionProbabilities"],
                "predictionReliable": prediction["predictionReliable"],
                "pillarCoverage": prediction["pillarCoverage"],
                "fieldInputs": row["fieldInputs"],
            }
        )

    total = len(rows)
    actual_distribution = Counter(r["actualCategory"] for r in result_rows)
    predicted_distribution = Counter(r["predictedCategory"] for r in result_rows)

    return {
        "summary": {
            "totalRows": total,
            "accuracy": round(correct / total, 4) if total else 0.0,
            "confusionMatrix": {actual: dict(counts) for actual, counts in confusion.items()},
            "actualDistribution": dict(actual_distribution),
            "predictedDistribution": dict(predicted_distribution),
        },
        "rows": result_rows,
    }


# Computed once at import time — the synthetic test set is a static asset,
# nothing to gain from re-running 300 rows of inference on every request.
TEST_SET_RESULT: dict = _compute_test_set_result()
