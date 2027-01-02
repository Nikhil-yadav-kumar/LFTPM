import { api } from "./api.ts";

export interface KPICard {
  label: string;
  value: string;
  hint: string;
}

export interface ChartPoint {
  name: string;
  value: number;
}

export interface DashboardData {
  role: string;
  full_name: string;
  kpis: KPICard[];
  activity_series: ChartPoint[];
  breakdown_series: ChartPoint[];
  cached: boolean;
}

export const dashboardService = {
  async getMyDashboard(): Promise<DashboardData> {
    const res = await api.get<DashboardData>("/dashboard/me");
    return res.data;
  },
};
