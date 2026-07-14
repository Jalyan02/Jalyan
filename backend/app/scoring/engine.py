"""Repayment Confidence Score — a transparent, rule-based credit-risk proxy.

Built entirely from data already in Firestore (BMP practices, the Hisab ledger,
and app-usage behavior). This is deliberately NOT a machine-learned model: every
sub-score below is a named, inspectable function of real fields, so a bank agent
(or a reviewer) can see exactly why a farmer landed at a given confidence level.
"""

from datetime import datetime, timezone
from typing import Any

from app.scoring.weights import (
    BAND_THRESHOLDS,
    BEHAVIORAL_SUB_WEIGHTS,
    BMP_SUB_WEIGHTS,
    DATA_CONFIDENCE_WEIGHTS,
    FARM_DETAILS_GOOD_PRACTICE_FLAGS,
    FINANCIAL_SUB_WEIGHTS,
    MAX_PLATFORM_SCORE,
    MAX_STOCKING_AVG_SCORE,
    PILLAR_WEIGHTS,
    PRE_STOCKING_GOOD_PRACTICE_FLAGS,
)

SPECIES_FIELDS = [
    "rohuComp",
    "catlaComp",
    "mrigalComp",
    "silverComp",
    "grassComp",
    "commonComp",
    "bhangonComp",
]

LABELS = {
    "platformScore": "Platform BMP score",
    "bmpCompleteness": "Farm & pre-stocking best-practice adherence",
    "stockingQuality": "Stocking practice quality",
    "ledgerActivity": "Financial ledger activity (Hisab entries)",
    "cashflowSignal": "Revenue vs. cost cash-flow signal",
    "formalitySignal": "Financial record formality",
    "loggingConsistency": "App logging consistency",
    "onboardingDepth": "Onboarding & data depth",
    "responsiveness": "Recency of activity",
}


def _clamp01(x: float) -> float:
    return max(0.0, min(1.0, x))


def _parse_dt(value: Any) -> datetime | None:
    if not value:
        return None
    if isinstance(value, datetime):
        return value
    try:
        return datetime.fromisoformat(str(value).replace("Z", "+00:00"))
    except ValueError:
        return None


def _flag_completeness(doc: dict | None, flags: list[str]) -> float:
    if not doc:
        return 0.0
    hits = sum(1 for f in flags if doc.get(f) is True)
    return hits / len(flags)


def _bmp_pillar(farmer: dict) -> dict[str, float]:
    rollups = farmer["rollups"]
    platform_score = _clamp01((rollups.get("score") or 0.0) / MAX_PLATFORM_SCORE)

    farm_flags = _flag_completeness(farmer.get("farmDetails"), FARM_DETAILS_GOOD_PRACTICE_FLAGS)
    pre_flags = _flag_completeness(farmer.get("preStocking"), PRE_STOCKING_GOOD_PRACTICE_FLAGS)
    has_farm = bool(farmer.get("farmDetails"))
    has_pre = bool(farmer.get("preStocking"))
    if has_farm or has_pre:
        weights_sum = (1 if has_farm else 0) + (1 if has_pre else 0)
        bmp_completeness = ((farm_flags if has_farm else 0) + (pre_flags if has_pre else 0)) / weights_sum
    else:
        bmp_completeness = 0.0

    stocking_docs = farmer.get("stocking") or []
    if stocking_docs:
        avgs = []
        diversity = 0
        for doc in stocking_docs:
            score = (doc.get("score") or {}).get("avScore")
            if score is not None:
                avgs.append(float(score))
            diversity += sum(1 for f in SPECIES_FIELDS if (doc.get(f) or 0) > 0)
        base = _clamp01((sum(avgs) / len(avgs)) / MAX_STOCKING_AVG_SCORE) if avgs else 0.0
        diversity_bonus = min(0.1, diversity * 0.02)
        stocking_quality = _clamp01(base + diversity_bonus)
    else:
        stocking_quality = _clamp01((rollups.get("stockingScore") or 0.0) / MAX_STOCKING_AVG_SCORE)

    return {
        "platformScore": platform_score,
        "bmpCompleteness": bmp_completeness,
        "stockingQuality": stocking_quality,
    }


def _financial_pillar(farmer: dict) -> dict[str, float]:
    hisab = farmer.get("hisab") or []
    ledger_activity = _clamp01(len(hisab) / 6)

    total_cost = 0.0
    for entry in hisab:
        amount = entry.get("totalAmount") if entry.get("totalAmount") is not None else entry.get("amount")
        total_cost += float(amount or 0.0)
    revenue = float(farmer["rollups"].get("totalRevenue") or 0.0)

    if revenue > 0 or total_cost > 0:
        denom = max(revenue, total_cost, 1.0)
        margin = (revenue - total_cost) / denom
        cashflow_signal = _clamp01((margin + 1) / 2)
    else:
        cashflow_signal = 0.0

    payment_modes = {e.get("paymentMode") for e in hisab if e.get("paymentMode")}
    harvest_recorded = bool(farmer.get("harvest")) or (farmer["rollups"].get("quantityHarvestedKg") or 0) > 0
    formality_points = 0.0
    if payment_modes:
        formality_points += 0.4
    if len(payment_modes) > 1:
        formality_points += 0.2
    if revenue > 0:
        formality_points += 0.2
    if harvest_recorded:
        formality_points += 0.2
    formality_signal = _clamp01(formality_points)

    return {
        "ledgerActivity": ledger_activity,
        "cashflowSignal": cashflow_signal,
        "formalitySignal": formality_signal,
    }


def _behavioral_pillar(farmer: dict) -> dict[str, float]:
    daily = farmer.get("dailyDetails") or []
    logging_consistency = _clamp01(len(daily) / 10)

    subcollections = ["farmDetails", "preStocking", "stocking", "dailyDetails", "hisab", "harvest"]
    populated = sum(1 for s in subcollections if farmer.get(s))
    onboarding_depth = _clamp01(
        (0.4 if farmer.get("onboardingCompleted") else 0.0) + 0.6 * (populated / len(subcollections))
    )

    last_activity = _parse_dt(farmer.get("lastActivity"))
    if last_activity is None:
        responsiveness = 0.0
    else:
        if last_activity.tzinfo is None:
            last_activity = last_activity.replace(tzinfo=timezone.utc)
        days = (datetime.now(timezone.utc) - last_activity).days
        if days <= 30:
            responsiveness = 1.0
        elif days <= 90:
            responsiveness = 0.6
        elif days <= 180:
            responsiveness = 0.3
        else:
            responsiveness = 0.1

    return {
        "loggingConsistency": logging_consistency,
        "onboardingDepth": onboarding_depth,
        "responsiveness": responsiveness,
    }


def _band(confidence: float) -> str:
    if confidence >= BAND_THRESHOLDS["High"]:
        return "High"
    if confidence >= BAND_THRESHOLDS["Medium"]:
        return "Medium"
    return "Watch"


def _data_confidence(farmer: dict) -> float:
    total = 0.0
    for key, weight in DATA_CONFIDENCE_WEIGHTS.items():
        if farmer.get(key):
            total += weight
    return round(total * 100, 1)


def score_farmer(farmer: dict) -> dict:
    bmp = _bmp_pillar(farmer)
    financial = _financial_pillar(farmer)
    behavioral = _behavioral_pillar(farmer)

    bmp_score = sum(bmp[k] * w for k, w in BMP_SUB_WEIGHTS.items())
    financial_score = sum(financial[k] * w for k, w in FINANCIAL_SUB_WEIGHTS.items())
    behavioral_score = sum(behavioral[k] * w for k, w in BEHAVIORAL_SUB_WEIGHTS.items())

    confidence = (
        bmp_score * PILLAR_WEIGHTS["bmp"]
        + financial_score * PILLAR_WEIGHTS["financial"]
        + behavioral_score * PILLAR_WEIGHTS["behavioral"]
    ) * 100

    all_subscores: list[tuple[str, str, float, float]] = []
    for k, v in bmp.items():
        all_subscores.append((k, "BMP", v, BMP_SUB_WEIGHTS[k] * PILLAR_WEIGHTS["bmp"]))
    for k, v in financial.items():
        all_subscores.append((k, "Financial", v, FINANCIAL_SUB_WEIGHTS[k] * PILLAR_WEIGHTS["financial"]))
    for k, v in behavioral.items():
        all_subscores.append((k, "Behavioral", v, BEHAVIORAL_SUB_WEIGHTS[k] * PILLAR_WEIGHTS["behavioral"]))

    drivers = []
    for key, pillar, value, weight in all_subscores:
        contribution = weight * (value - 0.5) * 2
        drivers.append(
            {
                "key": key,
                "label": LABELS[key],
                "pillar": pillar,
                "value": round(value * 100, 1),
                "contribution": round(contribution * 100, 2),
                "direction": "positive" if contribution >= 0 else "negative",
            }
        )
    drivers.sort(key=lambda d: abs(d["contribution"]), reverse=True)

    return {
        "confidence": round(_clamp01(confidence / 100) * 100, 1),
        "band": _band(confidence),
        "dataConfidence": _data_confidence(farmer),
        "pillars": {
            "bmp": round(bmp_score * 100, 1),
            "financial": round(financial_score * 100, 1),
            "behavioral": round(behavioral_score * 100, 1),
        },
        "drivers": drivers,
    }
