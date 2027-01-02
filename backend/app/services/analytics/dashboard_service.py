"""Dashboard aggregation service with Redis 60-second caching (Page 2)."""

import json

from app.infrastructure.cache.redis_client import redis_client
from app.models.iam.models import User
from app.repositories.iam.repository import IAMRepository
from app.schemas.analytics.dashboard import ChartPoint, DashboardResponse, KPICard
from sqlalchemy import func, select
from sqlalchemy.orm import Session

DASHBOARD_CACHE_TTL_SECONDS = 60


class DashboardService:
    """Builds role-scoped dashboard summaries with Redis caching."""

    def __init__(self, db: Session) -> None:
        self.db = db
        self.iam_repo = IAMRepository(db)

    def get_dashboard(self, user: User) -> DashboardResponse:
        """Return cached or freshly aggregated dashboard data for the user."""
        role = self.iam_repo.get_primary_role(user).lower()
        cache_key = f"dashboard:user:{user.id}:{role}"
        cached_raw = redis_client.get(cache_key)
        if cached_raw:
            payload = DashboardResponse.model_validate_json(cached_raw)
            payload.cached = True
            return payload

        total_users = self.db.scalar(select(func.count(User.id))) or 0

        if role == "farmer":
            kpis = [
                KPICard(label="Active Listings", value="0", hint="Add produce in Catalog"),
                KPICard(label="Pending Bookings", value="0", hint="Awaiting confirmation"),
                KPICard(label="Wallet Balance", value="$0.00", hint="Available for payout"),
                KPICard(label="Farm Rating", value="—", hint="No reviews yet"),
            ]
        elif role == "moderator":
            kpis = [
                KPICard(label="Pending Verifications", value="0", hint="Farmer KYC queue"),
                KPICard(label="Flagged Listings", value="0", hint="Awaiting review"),
                KPICard(label="Open Disputes", value="0", hint="Buyer–farmer escalations"),
                KPICard(label="Reports Resolved", value="0", hint="Last 7 days"),
            ]
        elif role in ("super_admin", "admin"):
            kpis = [
                KPICard(label="Registered Users", value=str(total_users), hint="Active platform accounts"),
                KPICard(label="Platform GMV", value="$0.00", hint="Gross marketplace volume"),
                KPICard(label="Pending Verifications", value="0", hint="KYC & audit queue"),
                KPICard(label="Open Disputes", value="0", hint="Moderation escalations"),
            ]
        else:  # consumer (default / End User)
            kpis = [
                KPICard(label="Upcoming Bookings", value="0", hint="Scheduled pickups"),
                KPICard(label="Saved Produce", value="0", hint="Favorites in Catalog"),
                KPICard(label="Wallet Balance", value="$0.00", hint="Ready for checkout"),
                KPICard(label="Local Farms", value=str(total_users), hint="Community members"),
            ]

        activity_series = [
            ChartPoint(name="Mon", value=0),
            ChartPoint(name="Tue", value=0),
            ChartPoint(name="Wed", value=0),
            ChartPoint(name="Thu", value=0),
            ChartPoint(name="Fri", value=0),
            ChartPoint(name="Sat", value=0),
            ChartPoint(name="Sun", value=0),
        ]
        breakdown_series = [
            ChartPoint(name="Completed", value=1),
            ChartPoint(name="Pending", value=0),
            ChartPoint(name="Cancelled", value=0),
        ]

        response = DashboardResponse(
            role=role,
            full_name=user.full_name,
            kpis=kpis,
            activity_series=activity_series,
            breakdown_series=breakdown_series,
            cached=False,
        )

        redis_client.setex(
            cache_key,
            DASHBOARD_CACHE_TTL_SECONDS,
            json.dumps(response.model_dump()),
        )
        return response
