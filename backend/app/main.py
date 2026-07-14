from fastapi import Depends, FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.openapi.docs import get_redoc_html

from app.auth import get_current_agent
from app.config import settings
from app.data.cache import cache_age_seconds
from app.models import Agent as AgentResponse
from app.models import HealthResponse
from app.routers import analytics, farmers, ml

app = FastAPI(
    title="Jalyan Credit Intelligence API",
    description=(
        "Read-only analytics API over Jalyan's Firestore data for bank agents. "
        "Serves farmer profiles, ledger data, and a transparent, rule-based Repayment "
        "Confidence Score computed from BMP, financial, and behavioral signals."
    ),
    # Under /api so production's nginx (which only proxies /api/*) reaches these
    # too — at the default root paths they'd fall through to the SPA fallback
    # and silently serve index.html instead of the docs.
    docs_url="/api/docs",
    # redoc_url disabled here (None) in favor of the manual route below — FastAPI's
    # built-in ReDoc page hardcodes redoc@next on jsdelivr, an unpinned npm dist-tag
    # that currently 404s at that bundle path (blank white screen, page loads but
    # its JS never resolves). Swagger UI's docs_url above doesn't have this problem
    # because it's pinned to swagger-ui-dist@5, not a moving tag.
    redoc_url=None,
    openapi_url="/api/openapi.json",
)


@app.get("/api/redoc", include_in_schema=False)
def redoc():
    return get_redoc_html(
        openapi_url=app.openapi_url,
        title=f"{app.title} - ReDoc",
        redoc_js_url="https://cdn.jsdelivr.net/npm/redoc@2/bundles/redoc.standalone.js",
    )

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(farmers.router)
app.include_router(analytics.router)
app.include_router(ml.router)


@app.get(
    "/api/health",
    response_model=HealthResponse,
    summary="Health check",
    description=(
        "Unauthenticated liveness probe. Also reports how many seconds old the "
        "in-memory farmer cache is (-1 if it has never been loaded), which is a "
        "useful signal for why a request just felt slow — see cache TTL in data/cache.py."
    ),
)
def health():
    return {"status": "ok", "cacheAgeSeconds": cache_age_seconds()}


@app.get(
    "/api/me",
    response_model=AgentResponse,
    summary="Current agent identity",
    description=(
        "Returns the identity of the signed-in bank agent, decoded directly from "
        "their verified Firebase ID token (uid, email, display name, avatar). "
        "Does not touch Firestore farmer data or run any scoring."
    ),
)
def me(agent=Depends(get_current_agent)):
    return {"uid": agent.uid, "email": agent.email, "name": agent.name, "picture": agent.picture}
