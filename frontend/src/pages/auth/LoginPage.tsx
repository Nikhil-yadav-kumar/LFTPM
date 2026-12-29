import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  Leaf,
  Lock,
  LogOut,
  Mail,
  ShieldCheck,
  Sprout,
  Truck,
} from "lucide-react";
import { Link } from "react-router-dom";
import { z } from "zod";
import { useAuth } from "../../app/providers/AuthProvider";

const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export function LoginPage() {
  const { user, login, logout } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (values: LoginFormValues) => {
    setServerError(null);
    try {
      await login(values.email, values.password);
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { detail?: string } } })?.response?.data
          ?.detail || "Login failed. Please check your credentials.";
      setServerError(message);
    }
  };

  if (user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-emerald-50 via-stone-50 to-amber-50/40 p-4">
        <div className="w-full max-w-md rounded-2xl border border-stone-200/80 bg-white p-8 shadow-xl shadow-emerald-950/5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
              <Sprout size={22} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-stone-900">
                Welcome, {user.full_name}
              </h1>
              <p className="text-sm text-stone-500">
                Signed in as{" "}
                <span className="font-medium text-stone-700">{user.email}</span>{" "}
                <span className="ml-1 inline-flex items-center rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium capitalize text-emerald-700 ring-1 ring-emerald-600/20">
                  {user.role}
                </span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void logout()}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500/30"
          >
            <LogOut size={16} />
            Sign Out
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-50 lg:grid lg:grid-cols-2">
      {/* Left Brand Panel */}
      <div className="relative hidden overflow-hidden bg-gradient-to-br from-emerald-950 via-emerald-900 to-teal-950 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="pointer-events-none absolute -top-24 -left-24 h-96 w-96 rounded-full bg-emerald-500/10 blur-3xl" />
        <div className="pointer-events-none absolute -right-24 -bottom-24 h-96 w-96 rounded-full bg-amber-400/10 blur-3xl" />

        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/20 ring-1 ring-emerald-400/30">
            <Sprout className="text-emerald-300" size={22} />
          </div>
          <span className="text-xl font-bold tracking-tight">LFTPM</span>
        </div>

        <div className="relative z-10 max-w-md space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full bg-emerald-800/60 px-3.5 py-1 text-xs font-medium text-emerald-200 ring-1 ring-emerald-500/30">
            <Leaf size={14} />
            Farm-to-Table Organic Marketplace
          </div>
          <h2 className="text-4xl font-bold leading-tight tracking-tight">
            Fresh from local soil to your kitchen table.
          </h2>
          <p className="text-base leading-relaxed text-emerald-100/80">
            Connect directly with verified organic farmers in your community.
            Browse seasonal harvests, place orders, and support sustainable
            agriculture.
          </p>

          <div className="grid gap-4 pt-4">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-800/70 text-emerald-300">
                <ShieldCheck size={16} />
              </div>
              <div>
                <p className="text-sm font-semibold">Certified Organic</p>
                <p className="text-xs text-emerald-100/70">
                  Every producer is vetted for sustainable, chemical-free
                  farming practices.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-800/70 text-emerald-300">
                <Truck size={16} />
              </div>
              <div>
                <p className="text-sm font-semibold">Harvest-Day Delivery</p>
                <p className="text-xs text-emerald-100/70">
                  Picked at peak ripeness and delivered straight from nearby
                  farms.
                </p>
              </div>
            </div>
          </div>
        </div>

        <p className="relative z-10 text-xs text-emerald-200/60">
          © {new Date().getFullYear()} LFTPM · Local Farm-to-Table Produce
          Marketplace
        </p>
      </div>

      {/* Right Form Panel */}
      <div className="flex min-h-screen flex-col items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md">
          {/* Mobile Brand Header */}
          <div className="mb-8 flex items-center justify-center gap-2.5 lg:hidden">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-700 text-white shadow-sm">
              <Sprout size={20} />
            </div>
            <span className="text-xl font-bold tracking-tight text-stone-900">
              LFTPM
            </span>
          </div>

          <div className="rounded-2xl border border-stone-200/80 bg-white p-8 shadow-xl shadow-stone-900/5">
            <div className="mb-6">
              <h1 className="text-2xl font-bold tracking-tight text-stone-900">
                Welcome back
              </h1>
              <p className="mt-1.5 text-sm text-stone-500">
                Sign in to your account to continue
              </p>
            </div>

            {serverError && (
              <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700">
                <AlertCircle size={18} className="mt-0.5 shrink-0" />
                <span>{serverError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-stone-700">
                  Email address
                </label>
                <div className="relative mt-1.5">
                  <Mail
                    size={17}
                    className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-stone-400"
                  />
                  <input
                    type="email"
                    {...register("email")}
                    className="w-full rounded-xl border border-stone-300 bg-white py-2.5 pr-3.5 pl-10 text-sm text-stone-900 placeholder:text-stone-400 transition focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                    placeholder="you@example.com"
                  />
                </div>
                {errors.email && (
                  <p className="mt-1.5 text-xs font-medium text-red-600">
                    {errors.email.message}
                  </p>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label className="block text-sm font-medium text-stone-700">
                    Password
                  </label>
                  <Link
                    to="/forgot-password"
                    className="text-xs font-medium text-emerald-700 hover:text-emerald-800 hover:underline"
                  >
                    Forgot password?
                  </Link>
                </div>
                <div className="relative mt-1.5">
                  <Lock
                    size={17}
                    className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-stone-400"
                  />
                  <input
                    type={showPassword ? "text" : "password"}
                    {...register("password")}
                    className="w-full rounded-xl border border-stone-300 bg-white py-2.5 pr-10 pl-10 text-sm text-stone-900 placeholder:text-stone-400 transition focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-stone-400 transition hover:text-stone-600"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                {errors.password && (
                  <p className="mt-1.5 text-xs font-medium text-red-600">
                    {errors.password.message}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSubmitting ? "Signing in..." : "Sign In"}
                {!isSubmitting && <ArrowRight size={16} />}
              </button>
            </form>

            <div className="mt-6 border-t border-stone-100 pt-5 text-center text-sm text-stone-600">
              Don&apos;t have an account?{" "}
              <Link
                to="/signup"
                className="font-semibold text-emerald-700 hover:text-emerald-800 hover:underline"
              >
                Sign up
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
