from collections import Counter, defaultdict
from datetime import datetime

from fastapi import APIRouter, Depends

from app.auth import get_current_agent
from app.data.cache import get_farmers
from app.data.loader import SHOWCASED_FPCS
from app.models import FpcCohortsResponse, OverviewResponse

router = APIRouter(prefix="/api/analytics", tags=["analytics"])

SPECIES_FIELDS = [
    "rohuComp",
    "catlaComp",
    "mrigalComp",
    "silverComp",
    "grassComp",
    "commonComp",
    "bhangonComp",
]


def _month_key(iso_str: str | None) -> str | None:
    if not iso_str:
        return None
    try:
        dt = datetime.fromisoformat(str(iso_str).replace("Z", "+00:00"))
        return dt.strftime("%Y-%m")
    except ValueError:
        return None


@router.get(
    "/overview",
    response_model=OverviewResponse,
    summary="Portfolio overview",
    description=(
        "Portfolio-wide aggregates across every cached farmer: risk band "
        "distribution, average score/confidence, total revenue/feed/harvest, "
        "monthly registration counts, species prevalence, and data provenance "
        "(real vs. synthetic). Computed fresh per request from the in-memory "
        "cache — cheap, no Firestore reads."
    ),
)
def overview(agent=Depends(get_current_agent)):
    farmers = get_farmers()
    n = len(farmers)

    band_counts = Counter(f["riskScore"]["band"] for f in farmers)
    scores = [f["rollups"]["score"] for f in farmers]
    confidences = [f["riskScore"]["confidence"] for f in farmers]
    revenues = [f["rollups"]["totalRevenue"] for f in farmers]
    harvested = [f["rollups"]["quantityHarvestedKg"] for f in farmers]
    feeds = [f["rollups"]["totalFeed"] for f in farmers]

    registrations = Counter()
    for f in farmers:
        key = _month_key(f.get("createdTime"))
        if key:
            registrations[key] += 1

    species_counts = Counter()
    active_stocking = 0
    for f in farmers:
        if f.get("stocking"):
            active_stocking += 1
        seen_species = set()
        for doc in f.get("stocking") or []:
            for sp in SPECIES_FIELDS:
                if (doc.get(sp) or 0) > 0:
                    seen_species.add(sp)
        species_counts.update(seen_species)

    source_counts = Counter(f.get("source", "real") for f in farmers)

    return {
        "totalFarmers": n,
        "avgScore": round(sum(scores) / n, 2) if n else 0,
        "avgConfidence": round(sum(confidences) / n, 2) if n else 0,
        "bandDistribution": dict(band_counts),
        "activeStockingCount": active_stocking,
        "totalFeed": round(sum(feeds), 2),
        "totalRevenue": round(sum(revenues), 2),
        "totalHarvestedKg": round(sum(harvested), 2),
        "topScore": round(max(scores), 2) if scores else 0,
        "registrationsByMonth": dict(sorted(registrations.items())),
        "speciesPrevalence": dict(species_counts),
        "dataProvenance": dict(source_counts),
        "cacheAgeSeconds": None,
    }


@router.get(
    "/fpc",
    response_model=FpcCohortsResponse,
    summary="FPC cohorts",
    description=(
        "Farmers grouped by FPC/association, restricted to the showcased "
        "cohorts (SMPSS, Bhailabari FPC), each with member count, average "
        "score/confidence, and risk band distribution — sorted by cohort "
        "size, descending."
    ),
)
def fpc_cohorts(agent=Depends(get_current_agent)):
    farmers = get_farmers()
    groups: dict[str, list[dict]] = defaultdict(list)
    for f in farmers:
        key = f.get("fpc")
        if key in SHOWCASED_FPCS:
            groups[key].append(f)

    result = []
    for name, members in sorted(groups.items(), key=lambda kv: -len(kv[1])):
        band_counts = Counter(m["riskScore"]["band"] for m in members)
        avg_confidence = sum(m["riskScore"]["confidence"] for m in members) / len(members)
        avg_score = sum(m["rollups"]["score"] for m in members) / len(members)
        result.append(
            {
                "fpc": name,
                "farmerCount": len(members),
                "avgScore": round(avg_score, 2),
                "avgConfidence": round(avg_confidence, 2),
                "bandDistribution": dict(band_counts),
            }
        )
    return {"cohorts": result}
