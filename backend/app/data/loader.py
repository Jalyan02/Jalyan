from datetime import datetime, timezone
from typing import Any

# Firestore's associationName is free-text and has accumulated spelling/casing
# variants for the same real-world FPC. Normalize to a canonical display name
# here (the single read site) rather than rewriting source documents.
_FPC_ALIASES: dict[str, str] = {
    alias.casefold(): canonical
    for canonical, aliases in {
        "SMPSS": [
            "SMPSS",
            "SMPSS ",
            "Smpss",
            "smpss",
            "SMPSSi",
            "SSMS",
            "Sampabati Meen Palan Samiti",
            "Sampavati Meen Palan Samiti",
            "Sampavati Meen Palan Samiti ",
            "sampabati",
            "sompabati",
        ],
        "Bhailabari FPC": [
            "BHAILLABARI FPC",
            "Bhaillabari",
            "Bhaillabari Fishery",
            "Bhaillabari fishery fpc",
            "Bhallabori FPC ",
            "bhaillaba FPC",
            "bhaillabari FPC",
            "bhaillabari fpc",
        ],
    }.items()
    for alias in aliases
}


def _normalize_fpc(association_name: str | None) -> str | None:
    if not association_name:
        return None
    return _FPC_ALIASES.get(association_name.casefold(), association_name)


# The two FPCs showcased on the dashboard's cohort screen (see analytics.py).
SHOWCASED_FPCS = {"SMPSS", "Bhailabari FPC"}

# Firestore predates this dashboard project; accounts registered before this
# cutoff are leftover test users from that earlier period, not real farmers,
# so they're dropped from every dashboard view. SMPSS is held to the cutoff
# like everyone else, but every one of Bhailabari FPC's real farmers predates
# it - excluding them would silently empty that cohort, so it stays exempt.
_REGISTRATION_CUTOFF = datetime(2026, 4, 1, tzinfo=timezone.utc)
_CUTOFF_EXEMPT_FPCS = {"Bhailabari FPC"}


def _created_before_cutoff(created_time: str | int | float | None) -> bool:
    if created_time is None:
        return False
    if isinstance(created_time, (int, float)):
        seconds = created_time / 1000 if created_time > 1e12 else created_time
        dt = datetime.fromtimestamp(seconds, tz=timezone.utc)
    elif isinstance(created_time, str):
        try:
            dt = datetime.fromisoformat(created_time.replace("Z", "+00:00"))
        except ValueError:
            return False
        if dt.tzinfo is None:
            dt = dt.replace(tzinfo=timezone.utc)
    else:
        return False
    return dt < _REGISTRATION_CUTOFF


def _iso(ts: Any) -> str | None:
    if ts is None:
        return None
    if isinstance(ts, (int, float)):
        return datetime.fromtimestamp(ts, tz=timezone.utc).isoformat()
    try:
        return ts.isoformat()
    except AttributeError:
        return str(ts)


def _doc_to_dict(doc) -> dict:
    d = doc.to_dict() or {}
    return _walk(d)


def _walk(value: Any) -> Any:
    if isinstance(value, dict):
        return {k: _walk(v) for k, v in value.items()}
    if isinstance(value, list):
        return [_walk(v) for v in value]
    if hasattr(value, "isoformat"):
        return _iso(value)
    return value


def _fetch_subcollection(user_ref, name: str) -> list[dict]:
    docs = user_ref.collection(name).stream()
    out = []
    for doc in docs:
        raw = _doc_to_dict(doc)
        payload = raw.get("data", raw) if isinstance(raw, dict) else raw
        out.append({"id": doc.id, **payload} if isinstance(payload, dict) else {"id": doc.id, "value": payload})
    return out


def load_farmer(db, uid: str, base_fields: dict | None = None) -> dict:
    user_ref = db.collection("users").document(uid)

    if base_fields is None:
        snap = user_ref.get()
        base_fields = _doc_to_dict(snap) if snap.exists else {}

    farm_details_docs = _fetch_subcollection(user_ref, "farmDetails")
    farm_details = farm_details_docs[0] if farm_details_docs else {}

    pre_stocking_docs = _fetch_subcollection(user_ref, "preStocking")
    pre_stocking = pre_stocking_docs[0] if pre_stocking_docs else {}

    stocking = _fetch_subcollection(user_ref, "stocking")
    daily_details = _fetch_subcollection(user_ref, "dailyDetails")
    hisab = _fetch_subcollection(user_ref, "hisab")
    harvest = _fetch_subcollection(user_ref, "harvest")

    timestamps = [base_fields.get("created_time")]
    for entry in daily_details:
        timestamps.append(entry.get("timestamp"))
    for entry in hisab:
        timestamps.append(entry.get("expenseDate"))
    timestamps = [t for t in timestamps if t]
    last_activity = max(timestamps) if timestamps else base_fields.get("created_time")

    return {
        "uid": uid,
        "name": base_fields.get("display_name", "") or "Unnamed farmer",
        "phone": base_fields.get("phone_number", ""),
        "email": base_fields.get("email", ""),
        "photoUrl": base_fields.get("photo_url", ""),
        "userType": base_fields.get("userType", "farmer"),
        "onboardingCompleted": bool(base_fields.get("onboardingCompleted", False)),
        "createdTime": base_fields.get("created_time"),
        "lastActivity": last_activity,
        "rollups": {
            "score": base_fields.get("score", 0.0) or 0.0,
            "stockingScore": base_fields.get("stockingScore", 0.0) or 0.0,
            "harvestScore": base_fields.get("harvestScore", 0.0) or 0.0,
            "totalFeed": base_fields.get("totalFeed", 0.0) or 0.0,
            "totalRevenue": base_fields.get("totalRevenue", 0.0) or 0.0,
            "quantityHarvestedKg": base_fields.get("quantityHarvestedKg", 0.0) or 0.0,
        },
        "fpc": _normalize_fpc(farm_details.get("associationName")),
        "farmDetails": farm_details or None,
        "preStocking": pre_stocking or None,
        "stocking": stocking,
        "dailyDetails": daily_details,
        "hisab": hisab,
        "harvest": harvest,
        "source": "real",
    }


def load_all_farmers(db) -> list[dict]:
    farmers = []
    for snap in db.collection("users").stream():
        base_fields = _doc_to_dict(snap)
        if base_fields.get("userType") not in (None, "farmer"):
            continue
        farmer = load_farmer(db, snap.id, base_fields=base_fields)
        if _created_before_cutoff(farmer["createdTime"]) and farmer["fpc"] not in _CUTOFF_EXEMPT_FPCS:
            continue
        farmers.append(farmer)
    return farmers
