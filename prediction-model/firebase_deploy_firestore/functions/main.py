import json
import os
from datetime import datetime, timezone

import numpy as np
import onnxruntime as rt
from firebase_functions import firestore_fn, options
from firebase_admin import initialize_app, firestore

initialize_app()

BASE_DIR = os.path.dirname(__file__)

with open(os.path.join(BASE_DIR, "all_fields.json")) as f:
    ALL_FIELDS = json.load(f)

with open(os.path.join(BASE_DIR, "marks_schema.json")) as f:
    MARKS_SCHEMA = json.load(f)

SESSION = rt.InferenceSession(os.path.join(BASE_DIR, "farmer_credit_lgbm.onnx"))
INPUT_NAME = SESSION.get_inputs()[0].name

MIN_PILLAR_COVERAGE = 0.5

# These are the keys written BY this function. If an incoming write already
# contains them, skip re-triggering, or this function would re-fire on its
# own output and loop forever.
OUTPUT_KEYS = {
    "predictedCategory", "predictionConfidence", "predictionReliable",
    "pillarCoverage", "predictionProbabilities", "predictionUpdatedAt",
}


def pillar_coverage(field_inputs: dict) -> dict:
    coverage = {}
    for pillar, fields in MARKS_SCHEMA.items():
        field_names = list(fields.keys())
        provided = sum(1 for f in field_names if f in field_inputs)
        coverage[pillar] = provided / len(field_names)
    return coverage


def run_prediction(field_inputs: dict) -> dict:
    row = np.array(
        [[field_inputs.get(f, np.nan) for f in ALL_FIELDS]], dtype=np.float32
    )
    pred_label, proba = SESSION.run(None, {INPUT_NAME: row})
    classes = ["Average", "Best", "Poor"]
    proba_dict = {c: round(float(p), 3) for c, p in zip(classes, proba[0])}

    coverage = pillar_coverage(field_inputs)
    weak_pillars = [p for p, c in coverage.items() if c < MIN_PILLAR_COVERAGE]

    if weak_pillars:
        confidence = (
            f"NOT RELIABLE - missing data in: {', '.join(weak_pillars)}"
        )
        reliable = False
    else:
        confidence = "reliable prediction - all pillars sufficiently covered"
        reliable = True

    return {
        "predictedCategory": str(pred_label[0]),
        "predictionReliable": reliable,
        "predictionConfidence": confidence,
        "pillarCoverage": {k: round(v, 2) for k, v in coverage.items()},
        "predictionProbabilities": proba_dict,
        "predictionUpdatedAt": datetime.now(timezone.utc).isoformat(),
    }


@firestore_fn.on_document_written(
    document="credit_assessments/{assessmentId}",
    region="us-central1",
)
def on_assessment_write(
    event: firestore_fn.Event[firestore_fn.Change],
) -> None:
    if event.data.after is None:
        # document was deleted, nothing to predict
        return

    doc = event.data.after.to_dict() or {}

    # avoid re-triggering on our own write: if the fields that changed are
    # ONLY our own output keys, skip.
    if event.data.before is not None:
        before = event.data.before.to_dict() or {}
        changed_keys = {
            k for k in doc if doc.get(k) != before.get(k)
        }
        if changed_keys and changed_keys.issubset(OUTPUT_KEYS):
            return

    field_inputs = doc.get("fields", {})
    if not isinstance(field_inputs, dict):
        return

    # only keep keys that are actually 0/1, ignore stray junk
    field_inputs = {
        k: v for k, v in field_inputs.items()
        if k in ALL_FIELDS and v in (0, 1, True, False)
    }

    result = run_prediction(field_inputs)

    db = firestore.client()
    db.collection("credit_assessments").document(
        event.params["assessmentId"]
    ).set(result, merge=True)
