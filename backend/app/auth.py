from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from firebase_admin import auth as firebase_auth

from app.access_mode import is_open_review
from app.config import settings
from app.firestore_client import get_db

# auto_error=False: a missing token must NOT short-circuit into an automatic
# 403 anymore, because it might be a legitimate anonymous request under the
# open-review flag - get_current_agent below decides what a missing token
# means once it knows whether that flag is on.
_bearer_scheme = HTTPBearer(
    description="Firebase ID token for an allowlisted agent account (omit entirely while open-review is on)",
    auto_error=False,
)


class Agent:
    def __init__(self, uid: str, email: str, name: str, picture: str | None):
        self.uid = uid
        self.email = email
        self.name = name
        self.picture = picture


_REVIEWER = Agent(uid="reviewer", email="reviewer@public-review", name="Public Reviewer", picture=None)


def _is_allowed(email: str) -> bool:
    email = email.lower()
    if email in settings.allowed_emails:
        return True
    domain = email.split("@")[-1]
    return domain in settings.allowed_domains


async def get_current_agent(credentials: HTTPAuthorizationCredentials | None = Depends(_bearer_scheme)) -> Agent:
    if credentials is None:
        if is_open_review():
            return _REVIEWER
        raise HTTPException(status_code=403, detail="Not authenticated")

    get_db()  # ensures firebase_admin app is initialized before verify_id_token
    token = credentials.credentials
    try:
        decoded = firebase_auth.verify_id_token(token)
    except Exception:
        raise HTTPException(status_code=401, detail="Invalid or expired token")

    email = decoded.get("email", "")
    if not decoded.get("email_verified", False) or not _is_allowed(email):
        raise HTTPException(status_code=403, detail="This account is not authorized for the Jalyan agent dashboard")

    return Agent(
        uid=decoded["uid"],
        email=email,
        name=decoded.get("name", email),
        picture=decoded.get("picture"),
    )
