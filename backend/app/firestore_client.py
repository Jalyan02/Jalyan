import firebase_admin
from firebase_admin import credentials, firestore

from app.config import settings

_app = None
_db = None


def get_db():
    global _app, _db
    if _db is None:
        cred = credentials.Certificate(str(settings.sa_key_path))
        _app = firebase_admin.initialize_app(cred, {"projectId": settings.firebase_project_id})
        _db = firestore.client()
    return _db
