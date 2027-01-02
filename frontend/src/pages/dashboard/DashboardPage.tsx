import { useCallback, useEffect, useState, type MouseEvent } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  Activity,
  ArrowUpRight,
  BarChart3,
  Clock,
  LogOut,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Sprout,
  Tractor,
  TrendingUp,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { Navigate } from "react-router-dom";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useAuth } from "../../app/providers/AuthProvider";
import {
  dashboardService,
  type DashboardData,
} from "../../services/api/dashboardService.ts";

const DONUT_COLORS = ["#047857", "#d97706", "#dc2626"];

type RoleKey = "consumer" | "farmer" | "moderator" | "super_admin";

interface RoleLayoutConfig {
  label: string;
  badgeClass: string;
  accentBar: string;
  subtitle: string;
  kpiHeading: string;
  activityTitle: string;
  breakdownTitle: string;
  icon: typeof ShoppingBag;
  quickActions: { label: string; description: string; module: string }[];
}

const ROLE_CONFIG: Record<RoleKey, RoleLayoutConfig> = {
  consumer: {
    label: "End User (Consumer)",
    badgeClass: "bg-emerald-100 text-emerald-800 border-emerald-200",
    accentBar: "bg-emerald-600",
    subtitle: "Track your upcoming pickups, saved produce, and wallet balance.",
    kpiHeading: "Your Marketplace Overview",
    activityTitle: "Weekly Orders Activity",
    breakdownTitle: "Order Status Breakdown",
    icon: ShoppingBag,
    quickActions: [
      {
        label: "Browse Produce",
        description: "Explore fresh local organic listings",
        module: "Catalog module (upcoming)",
      },
      {
        label: "My Bookings",
        description: "View scheduled farm pickups",
        module: "Bookings module (upcoming)",
      },
      {
        label: "Wallet",
        description: "Manage balance and checkout funds",
        module: "Wallet module (upcoming)",
      },
    ],
  },
  farmer: {
    label: "Service Provider (Farmer)",
    badgeClass: "bg-amber-100 text-amber-800 border-amber-200",
    accentBar: "bg-amber-500",
    subtitle: "Manage your farm listings, incoming bookings, and payouts.",
    kpiHeading: "Farm Operations Overview",
    activityTitle: "Weekly Bookings Activity",
    breakdownTitle: "Fulfillment Status Breakdown",
    icon: Tractor,
    quickActions: [
      {
        label: "Add Listing",
        description: "Publish new seasonal produce",
        module: "Catalog module (upcoming)",
      },
      {
        label: "Pending Bookings",
        description: "Confirm or schedule buyer pickups",
        module: "Bookings module (upcoming)",
      },
      {
        label: "Payouts",
        description: "Review earnings and wallet transfers",
        module: "Wallet module (upcoming)",
      },
    ],
  },
  moderator: {
    label: "Moderator",
    badgeClass: "bg-blue-100 text-blue-800 border-blue-200",
    accentBar: "bg-blue-600",
    subtitle:
      "Review farmer verifications, flagged listings, and open disputes.",
    kpiHeading: "Moderation Queue Overview",
    activityTitle: "Weekly Reviews Completed",
    breakdownTitle: "Dispute Resolution Breakdown",
    icon: ShieldAlert,
    quickActions: [
      {
        label: "KYC Queue",
        description: "Verify submitted farmer documents",
        module: "Admin & Moderation module (upcoming)",
      },
      {
        label: "Flagged Listings",
        description: "Inspect reported produce items",
        module: "Admin & Moderation module (upcoming)",
      },
      {
        label: "Open Disputes",
        description: "Resolve buyer–farmer escalations",
        module: "Admin & Moderation module (upcoming)",
      },
    ],
  },
  super_admin: {
    label: "Super Admin",
    badgeClass: "bg-purple-100 text-purple-800 border-purple-200",
    accentBar: "bg-purple-600",
    subtitle: "Monitor platform-wide growth, user accounts, and system health.",
    kpiHeading: "Platform Administration Overview",
    activityTitle: "Weekly Platform Activity",
    breakdownTitle: "System Order Breakdown",
    icon: ShieldCheck,
    quickActions: [
      {
        label: "User Management",
        description: "Manage roles and account access",
        module: "IAM Admin module (upcoming)",
      },
      {
        label: "Audit Logs",
        description: "Review security and admin actions",
        module: "Admin & Moderation module (upcoming)",
      },
      {
        label: "Platform Settings",
        description: "Configure marketplace policies",
        module: "Admin & Moderation module (upcoming)",
      },
    ],
  },
};

function resolveRoleKey(role: string): RoleKey {
  const normalized = role.toLowerCase();
  if (normalized === "farmer") return "farmer";
  if (normalized === "moderator") return "moderator";
  if (normalized === "super_admin" || normalized === "admin")
    return "super_admin";
  return "consumer";
}

function getKpiIcon(label: string) {
  const lower = label.toLowerCase();
  if (lower.includes("wallet") || lower.includes("gmv")) return Wallet;
  if (lower.includes("user") || lower.includes("farm")) return Users;
  if (lower.includes("dispute") || lower.includes("flag")) return ShieldAlert;
  if (lower.includes("verification")) return ShieldCheck;
  if (lower.includes("booking")) return Clock;
  if (lower.includes("rating") || lower.includes("resolved")) return TrendingUp;
  return Activity;
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function MotionHeading({
  text,
  className = "",
}: {
  text: string;
  className?: string;
}) {
  const words = text.split(" ");
  return (
    <motion.h2
      className={className}
      initial="hidden"
      animate="visible"
      variants={{
        hidden: {},
        visible: { transition: { staggerChildren: 0.055 } },
      }}
    >
      {words.map((word, idx) => (
        <motion.span
          key={`${word}-${idx}`}
          className="inline-block mr-[0.25em] last:mr-0"
          variants={{
            hidden: { opacity: 0, y: 12 },
            visible: {
              opacity: 1,
              y: 0,
              transition: { duration: 0.38, ease: [0.22, 1, 0.36, 1] },
            },
          }}
        >
          {word}
        </motion.span>
      ))}
    </motion.h2>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="shimmer-skeleton h-16 w-full max-w-xl rounded-2xl" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="shimmer-skeleton h-32 rounded-2xl" />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="shimmer-skeleton h-80 rounded-2xl" />
        <div className="shimmer-skeleton h-80 rounded-2xl" />
      </div>
    </div>
  );
}

export function DashboardPage() {
  const { user, isLoading: authLoading, logout } = useAuth();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [chartType, setChartType] = useState<"bar" | "area">("bar");
  const [activeSlice, setActiveSlice] = useState<number | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  const [actionNotice, setActionNotice] = useState<{
    label: string;
    module: string;
  } | null>(null);

  const handleSpotlightMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - rect.top}px`);
  };

  const loadDashboard = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError(null);
    try {
      const res = await dashboardService.getMyDashboard();
      setData(res);
      setLastUpdated(
        new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })
      );
    } catch {
      setError("Could not load dashboard metrics. Please try again.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    if (!user) return;
    void loadDashboard(false);
  }, [user, loadDashboard]);

  if (authLoading) {
    return (
      <div className="min-h-screen bg-stone-50 p-6">
        <div className="mx-auto max-w-6xl">
          <DashboardSkeleton />
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const activeRoleKey = resolveRoleKey(data?.role ?? user.role);
  const roleConfig = ROLE_CONFIG[activeRoleKey];
  const RoleIcon = roleConfig.icon;

  return (
    <MotionConfig reducedMotion="user">
    <div className="min-h-screen dot-grid bg-stone-50 text-stone-900">
      {/* Top Navbar */}
      <header className="sticky top-0 z-20 border-b border-stone-200/80 bg-white/85 px-6 py-4 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <motion.div
              whileHover={{ scale: 1.06, rotate: -4 }}
              whileTap={{ scale: 0.96 }}
              transition={{ type: "spring", stiffness: 400, damping: 22 }}
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-700 text-white shadow-sm"
            >
              <Sprout size={20} />
            </motion.div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-stone-900">
                LFTPM Dashboard
              </h1>
              <div className="flex items-center gap-2 text-xs text-stone-600">
                <span className="font-medium">{user.full_name}</span>
                <span
                  className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${roleConfig.badgeClass}`}
                >
                  <RoleIcon size={11} />
                  {roleConfig.label}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <motion.button
              type="button"
              whileHover={{ y: -1, scale: 1.02 }}
              whileTap={{ scale: 0.96 }}
              transition={{ type: "spring", stiffness: 420, damping: 24 }}
              onClick={() => void loadDashboard(true)}
              disabled={refreshing}
              className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3 py-1.5 text-xs font-semibold text-stone-700 shadow-xs transition-colors hover:border-stone-300 hover:bg-stone-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600/40 disabled:opacity-60"
            >
              <RefreshCw
                size={14}
                className={refreshing ? "animate-spin" : ""}
              />
              {refreshing ? "Refreshing..." : "Refresh"}
            </motion.button>
            <motion.button
              type="button"
              whileHover={{ y: -1, scale: 1.02 }}
              whileTap={{ scale: 0.96 }}
              transition={{ type: "spring", stiffness: 420, damping: 24 }}
              onClick={() => void logout()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3 py-1.5 text-xs font-semibold text-stone-700 shadow-xs transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/40"
            >
              <LogOut size={14} />
              Sign Out
            </motion.button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 p-6">
        <AnimatePresence mode="wait">
          {error && (
            <motion.div
              key="error-banner"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
              className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700"
            >
              {error}
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence mode="wait">
          {actionNotice && (
            <motion.div
              key={actionNotice.label}
              initial={{ opacity: 0, y: -10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ type: "spring", stiffness: 380, damping: 28 }}
              className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900"
            >
              <div className="flex items-center gap-2">
                <Sparkles size={16} className="text-emerald-700" />
                <span>
                  <strong>{actionNotice.label}</strong> connects to the{" "}
                  <span className="font-medium">{actionNotice.module}</span>.
                </span>
              </div>
              <button
                type="button"
                onClick={() => setActionNotice(null)}
                aria-label="Dismiss notice"
                className="rounded-lg p-1 text-emerald-700 transition hover:bg-emerald-100"
              >
                <X size={16} />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {loading || !data ? (
          <DashboardSkeleton />
        ) : (
          <div key={activeRoleKey} className="space-y-6">
            {/* Role-Scoped Header */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              onMouseMove={handleSpotlightMove}
              className="spotlight-light flex flex-col justify-between gap-4 overflow-hidden rounded-2xl border border-stone-200/80 bg-white p-5 shadow-sm sm:flex-row sm:items-center"
            >
              <div className="relative z-10">
                <motion.p
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.35, delay: 0.05 }}
                  className="text-xs font-semibold tracking-wide text-emerald-700 uppercase"
                >
                  {getGreeting()}, {user.full_name.split(" ")[0]}
                </motion.p>
                <div className="mt-1 flex flex-wrap items-center gap-2">
                  <MotionHeading
                    text={roleConfig.kpiHeading}
                    className="text-xl font-bold tracking-tight text-stone-900"
                  />
                  <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-[11px] font-medium text-stone-600">
                    {data.cached ? "Cached · 60s TTL" : "Live snapshot"}
                  </span>
                  {lastUpdated && (
                    <span className="text-[11px] text-stone-400">
                      Updated {lastUpdated}
                    </span>
                  )}
                </div>
                <p className="mt-1 text-sm text-stone-500">
                  {roleConfig.subtitle}
                </p>
              </div>
              <motion.span
                whileHover={{ scale: 1.04 }}
                transition={{ type: "spring", stiffness: 400, damping: 22 }}
                className={`relative z-10 inline-flex w-fit items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${roleConfig.badgeClass}`}
              >
                <RoleIcon size={13} />
                {roleConfig.label}
              </motion.span>
            </motion.div>

            {/* Role-Based KPI Cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {data.kpis.map((kpi, idx) => {
                const KpiIcon = getKpiIcon(kpi.label);
                return (
                  <motion.div
                    key={kpi.label}
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.4,
                      delay: 0.06 * idx,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    whileHover={{ y: -4, scale: 1.01 }}
                    onMouseMove={handleSpotlightMove}
                    className="spotlight-light group relative overflow-hidden rounded-2xl border border-stone-200/80 bg-white p-5 shadow-xs transition-colors hover:border-emerald-200"
                  >
                    <div
                      className={`absolute inset-x-0 top-0 h-1 ${roleConfig.accentBar} opacity-80 transition group-hover:opacity-100`}
                    />
                    <div className="relative z-10 flex items-start justify-between">
                      <p className="text-sm font-medium text-stone-500">
                        {kpi.label}
                      </p>
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-stone-100 text-stone-600 transition duration-200 group-hover:scale-110 group-hover:rotate-3 group-hover:bg-emerald-50 group-hover:text-emerald-700">
                        <KpiIcon size={17} />
                      </div>
                    </div>
                    <p className="relative z-10 mt-3 text-3xl font-bold tracking-tight text-stone-900">
                      {kpi.value}
                    </p>
                    <p className="relative z-10 mt-1.5 text-xs text-stone-400">
                      {kpi.hint}
                    </p>
                  </motion.div>
                );
              })}
            </div>

            {/* Recharts Bar/Area & Donut Charts */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
                className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-xs"
              >
                <div className="mb-4 flex items-center justify-between gap-2">
                  <h2 className="flex items-center gap-2 text-base font-semibold text-stone-900">
                    <BarChart3 size={18} className="text-emerald-700" />
                    {roleConfig.activityTitle}
                  </h2>
                  <div className="relative flex items-center gap-1 rounded-lg bg-stone-100 p-0.5">
                    {(["bar", "area"] as const).map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setChartType(type)}
                        className={`relative z-10 rounded-md px-2.5 py-1 text-xs font-semibold capitalize transition-colors ${
                          chartType === type
                            ? "text-stone-900"
                            : "text-stone-500 hover:text-stone-800"
                        }`}
                      >
                        {chartType === type && (
                          <motion.span
                            layoutId="chartTogglePill"
                            transition={{
                              type: "spring",
                              stiffness: 420,
                              damping: 30,
                            }}
                            className="absolute inset-0 -z-10 rounded-md bg-white shadow-xs"
                          />
                        )}
                        {type}
                      </button>
                    ))}
                  </div>
                </div>
                <AnimatePresence mode="wait">
                  <motion.div
                    key={chartType}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.22 }}
                    className="h-64"
                  >
                    <ResponsiveContainer width="100%" height="100%">
                      {chartType === "bar" ? (
                        <BarChart data={data.activity_series}>
                          <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                          <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                          <Tooltip />
                          <Bar
                            dataKey="value"
                            fill="#047857"
                            radius={[6, 6, 0, 0]}
                          />
                        </BarChart>
                      ) : (
                        <AreaChart data={data.activity_series}>
                          <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                          <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                          <Tooltip />
                          <Area
                            type="monotone"
                            dataKey="value"
                            stroke="#047857"
                            strokeWidth={2}
                            fill="#d1fae5"
                          />
                        </AreaChart>
                      )}
                    </ResponsiveContainer>
                  </motion.div>
                </AnimatePresence>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-xs"
              >
                <h2 className="mb-4 text-base font-semibold text-stone-900">
                  {roleConfig.breakdownTitle}
                </h2>
                <div className="grid grid-cols-1 items-center gap-4 sm:grid-cols-2">
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={data.breakdown_series}
                          dataKey="value"
                          nameKey="name"
                          innerRadius={55}
                          outerRadius={85}
                          paddingAngle={4}
                          onMouseEnter={(_, idx) => setActiveSlice(idx)}
                          onMouseLeave={() => setActiveSlice(null)}
                        >
                          {data.breakdown_series.map((entry, idx) => (
                            <Cell
                              key={entry.name}
                              fill={DONUT_COLORS[idx % DONUT_COLORS.length]}
                              opacity={
                                activeSlice === null || activeSlice === idx
                                  ? 1
                                  : 0.45
                              }
                            />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="space-y-2.5">
                    {data.breakdown_series.map((entry, idx) => (
                      <motion.div
                        key={entry.name}
                        whileHover={{ x: 3 }}
                        transition={{ type: "spring", stiffness: 420, damping: 26 }}
                        onMouseEnter={() => setActiveSlice(idx)}
                        onMouseLeave={() => setActiveSlice(null)}
                        className={`flex cursor-pointer items-center justify-between rounded-xl border px-3.5 py-2.5 transition-colors ${
                          activeSlice === idx
                            ? "border-emerald-200 bg-emerald-50/70"
                            : "border-stone-100 bg-stone-50"
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <span
                            className="h-2.5 w-2.5 rounded-full"
                            style={{
                              backgroundColor:
                                DONUT_COLORS[idx % DONUT_COLORS.length],
                            }}
                          />
                          <span className="text-sm font-medium text-stone-700">
                            {entry.name}
                          </span>
                        </div>
                        <span className="text-sm font-bold text-stone-900">
                          {entry.value}
                        </span>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Role-Specific Interactive Quick Actions */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-xs"
            >
              <h2 className="mb-3 text-base font-semibold text-stone-900">
                {roleConfig.label} Quick Actions
              </h2>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {roleConfig.quickActions.map((action) => (
                  <motion.button
                    key={action.label}
                    type="button"
                    whileHover={{ y: -3, scale: 1.01 }}
                    whileTap={{ scale: 0.98 }}
                    transition={{ type: "spring", stiffness: 400, damping: 24 }}
                    onClick={() =>
                      setActionNotice({
                        label: action.label,
                        module: action.module,
                      })
                    }
                    className="group flex items-start justify-between rounded-xl border border-stone-200 bg-stone-50 p-4 text-left transition-colors hover:border-emerald-300 hover:bg-emerald-50/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600/40"
                  >
                    <div>
                      <p className="text-sm font-semibold text-stone-900 group-hover:text-emerald-900">
                        {action.label}
                      </p>
                      <p className="mt-1 text-xs text-stone-500">
                        {action.description}
                      </p>
                    </div>
                    <ArrowUpRight
                      size={16}
                      className="mt-0.5 shrink-0 text-stone-400 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-emerald-700"
                    />
                  </motion.button>
                ))}
              </div>
            </motion.div>
          </div>
        )}
      </main>
    </div>
    </MotionConfig>
  );
}
