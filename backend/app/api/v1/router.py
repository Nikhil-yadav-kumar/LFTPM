"""Aggregates all API v1 endpoint routers."""

from fastapi import APIRouter

from app.api.v1.endpoints.analytics.dashboard import router as dashboard_router
from app.api.v1.endpoints.iam.auth import router as auth_router

api_v1_router = APIRouter()
api_v1_router.include_router(auth_router)
api_v1_router.include_router(dashboard_router)
