import time
from threading import Lock

from app.data.loader import load_all_farmers
from app.firestore_client import get_db
from app.scoring.engine import score_farmer

_TTL_SECONDS = 300
_lock = Lock()
_cache: dict = {"farmers": None, "loaded_at": 0.0}


def _refresh() -> list[dict]:
    db = get_db()
    farmers = load_all_farmers(db)
    for farmer in farmers:
        farmer["riskScore"] = score_farmer(farmer)
    _cache["farmers"] = farmers
    _cache["loaded_at"] = time.time()
    return farmers


def get_farmers(force: bool = False) -> list[dict]:
    with _lock:
        stale = _cache["farmers"] is None or (time.time() - _cache["loaded_at"]) > _TTL_SECONDS
        if force or stale:
            return _refresh()
        return _cache["farmers"]


def get_farmer(uid: str) -> dict | None:
    for farmer in get_farmers():
        if farmer["uid"] == uid:
            return farmer
    return None


def cache_age_seconds() -> float:
    return time.time() - _cache["loaded_at"] if _cache["loaded_at"] else -1
