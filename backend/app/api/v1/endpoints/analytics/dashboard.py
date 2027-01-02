"""Dashboard API endpoint (Page 2)."""

from app.api.deps import get_current_user, get_db
from app.models.iam.models import User
from app.schemas.analytics.dashboard import DashboardResponse
from app.services.analytics.dashboard_service import DashboardService
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


@router.get("/me", response_model=DashboardResponse)
def get_my_dashboard(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> DashboardResponse:
    """Return role-scoped KPI cards and chart data (cached in Redis for 60s)."""
    return DashboardService(db).get_dashboard(current_user)
