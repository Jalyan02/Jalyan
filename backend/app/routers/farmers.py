from datetime import datetime
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, Query

from app.auth import get_current_agent
from app.data.cache import get_farmer, get_farmers
from app.models import FarmerDetail, FarmerListResponse, HisabResponse

router = APIRouter(prefix="/api/farmers", tags=["farmers"])


def _summary(f: dict) -> dict:
    return {
        "uid": f["uid"],
        "name": f["name"],
        "phone": f["phone"],
        "email": f["email"],
        "photoUrl": f["photoUrl"],
        "fpc": f.get("fpc"),
        "score": f["rollups"]["score"],
        "totalRevenue": f["rollups"]["totalRevenue"],
        "band": f["riskScore"]["band"],
        "confidence": f["riskScore"]["confidence"],
        "dataConfidence": f["riskScore"]["dataConfidence"],
        "lastActivity": f.get("lastActivity"),
        "onboardingCompleted": f["onboardingCompleted"],
        "source": f.get("source", "real"),
    }


_SORT_KEYS = {
    "name": lambda f: (f["name"] or "").lower(),
    "score": lambda f: f["rollups"]["score"],
    "confidence": lambda f: f["riskScore"]["confidence"],
    "lastActivity": lambda f: f.get("lastActivity") or "",
}


@router.get(
    "",
    response_model=FarmerListResponse,
    summary="List farmers",
    description=(
        "Summary rows for every farmer in the cached portfolio, with the computed "
        "risk band/confidence and precomputed rollup fields. Supports search, "
        "FPC and band filters, and sorting. Served entirely from the in-memory "
        "cache (see /api/health for its age) — no Firestore reads per call."
    ),
)
def list_farmers(
    search: str = Query("", description="Case-insensitive match against name, phone, or email"),
    fpc: str = Query("", description="Exact FPC/association name filter (use 'Unaffiliated' for farmers with no FPC)"),
    band: Literal["", "High", "Medium", "Watch"] = Query("", description="Filter by risk band"),
    sort: Literal["name", "score", "confidence", "lastActivity"] = Query("confidence", description="Sort key"),
    direction: Literal["asc", "desc"] = Query("desc", description="Sort direction"),
    agent=Depends(get_current_agent),
):
    farmers = get_farmers()

    if search:
        s = search.lower()
        farmers = [
            f for f in farmers if s in (f["name"] or "").lower() or s in (f["phone"] or "") or s in (f["email"] or "").lower()
        ]
    if fpc:
        farmers = [f for f in farmers if (f.get("fpc") or "Unaffiliated") == fpc]
    if band:
        farmers = [f for f in farmers if f["riskScore"]["band"] == band]

    key_fn = _SORT_KEYS.get(sort, _SORT_KEYS["confidence"])
    farmers = sorted(farmers, key=key_fn, reverse=(direction == "desc"))

    return {"total": len(farmers), "farmers": [_summary(f) for f in farmers]}


@router.get(
    "/{uid}",
    response_model=FarmerDetail,
    summary="Farmer detail",
    description=(
        "Full profile for one farmer: raw Firestore fields (farm details, "
        "pre-stocking, stocking, daily logs, hisab ledger, harvest), the "
        "precomputed rollups written by the Jalyan app, and the full "
        "Repayment Confidence Score breakdown (pillars + top drivers) computed "
        "by this backend at cache-refresh time. 404 if the uid isn't in the cache."
    ),
)
def farmer_detail(uid: str, agent=Depends(get_current_agent)):
    farmer = get_farmer(uid)
    if not farmer:
        raise HTTPException(status_code=404, detail="Farmer not found")
    return farmer


@router.get(
    "/{uid}/hisab",
    response_model=HisabResponse,
    summary="Farmer ledger (Hisab)",
    description=(
        "One farmer's raw Hisab ledger entries plus aggregates computed fresh "
        "on every call (in-memory, no Firestore I/O): total spend, spend by "
        "category, spend by month, and the machinery/man-power/transport cost "
        "breakdown. 404 if the uid isn't in the cache."
    ),
)
def farmer_hisab(uid: str, agent=Depends(get_current_agent)):
    farmer = get_farmer(uid)
    if not farmer:
        raise HTTPException(status_code=404, detail="Farmer not found")

    entries = farmer.get("hisab") or []
    total_amount = 0.0
    by_category: dict[str, float] = {}
    by_month: dict[str, float] = {}
    cost_breakdown = {"machineryCost": 0.0, "manPowerCost": 0.0, "transportCost": 0.0}

    for e in entries:
        amount = float(e.get("totalAmount") if e.get("totalAmount") is not None else e.get("amount") or 0.0)
        total_amount += amount
        cat = e.get("category") or "uncategorized"
        by_category[cat] = by_category.get(cat, 0.0) + amount

        month = None
        if e.get("expenseDate"):
            try:
                month = datetime.fromisoformat(str(e["expenseDate"]).replace("Z", "+00:00")).strftime("%Y-%m")
            except ValueError:
                month = None
        if month:
            by_month[month] = by_month.get(month, 0.0) + amount

        for cost_key in cost_breakdown:
            cost_breakdown[cost_key] += float(e.get(cost_key) or 0.0)

    return {
        "uid": uid,
        "entries": sorted(entries, key=lambda e: e.get("expenseDate") or "", reverse=True),
        "totalAmount": round(total_amount, 2),
        "totalRevenue": farmer["rollups"]["totalRevenue"],
        "byCategory": {k: round(v, 2) for k, v in by_category.items()},
        "byMonth": dict(sorted(by_month.items())),
        "costBreakdown": {k: round(v, 2) for k, v in cost_breakdown.items()},
        "entryCount": len(entries),
    }
