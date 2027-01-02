"""Pydantic V2 schemas for the role-based dashboard (Page 2)."""

from pydantic import BaseModel


class KPICard(BaseModel):
    """Single KPI metric card."""

    label: str
    value: str
    hint: str


class ChartPoint(BaseModel):
    """Data point for bar and donut charts."""

    name: str
    value: int


class DashboardResponse(BaseModel):
    """Role-scoped dashboard summary payload."""

    role: str
    full_name: str
    kpis: list[KPICard]
    activity_series: list[ChartPoint]
    breakdown_series: list[ChartPoint]
    cached: bool = False
