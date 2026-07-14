"""Remotely-toggleable public review flag.

Reads a single Firestore document (config/access, field openReview) rather
than an env var or a baked-in image setting, specifically so it can be
flipped from the Firebase console (or the Admin SDK) with no rebuild, push,
or redeploy — a few seconds of Firestore write latency plus this module's
own cache TTL. Meant to be turned on briefly for hackathon judges who don't
have an allow-listed account, then back off.
"""

import time
from threading import Lock

from app.firestore_client import get_db

_TTL_SECONDS = 30
_lock = Lock()
_cache: dict = {"value": False, "loaded_at": 0.0}


def _refresh() -> bool:
    db = get_db()
    snap = db.collection("config").document("access").get()
    value = bool((snap.to_dict() or {}).get("openReview", False)) if snap.exists else False
    _cache["value"] = value
    _cache["loaded_at"] = time.time()
    return value


def is_open_review() -> bool:
    with _lock:
        stale = (time.time() - _cache["loaded_at"]) > _TTL_SECONDS
        if stale:
            try:
                return _refresh()
            except Exception:
                # Firestore hiccup shouldn't lock reviewers out or, worse,
                # accidentally throw the doors open - fall back to the last
                # known value, or closed if we've never successfully read it.
                return _cache["value"]
        return _cache["value"]
