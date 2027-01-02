import { useState, type MouseEvent } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  Leaf,
  Lock,
  Mail,
  ShieldCheck,
  Sprout,
  Truck,
} from "lucide-react";
import { Link, Navigate } from "react-router-dom";
import { z } from "zod";
import { useAuth } from "../../app/providers/AuthProvider";

const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export function LoginPage() {
  const { user, login } = useAuth();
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

  const handleSpotlightMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - rect.top}px`);
  };

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <MotionConfig reducedMotion="user">
    <div className="min-h-screen dot-grid bg-stone-50 lg:grid lg:grid-cols-2">
      {/* Left Brand Panel */}
      <div
        onMouseMove={handleSpotlightMove}
        className="spotlight-dark relative hidden overflow-hidden bg-gradient-to-br from-emerald-950 via-emerald-900 to-teal-950 p-12 text-white lg:flex lg:flex-col lg:justify-between"
      >
        <div className="animate-float-slow pointer-events-none absolute -top-24 -left-24 h-96 w-96 rounded-full bg-emerald-500/15 blur-3xl" />
        <div
          className="animate-float-slow pointer-events-none absolute -right-24 -bottom-24 h-96 w-96 rounded-full bg-amber-400/15 blur-3xl"
          style={{ animationDelay: "3s" }}
        />

        <div className="animate-fade-up relative z-10 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/20 ring-1 ring-emerald-400/30 transition hover:scale-105">
            <Sprout className="text-emerald-300" size={22} />
          </div>
          <span className="text-xl font-bold tracking-tight">LFTPM</span>
        </div>

        <div className="relative z-10 max-w-md space-y-6">
          <div className="animate-fade-up stagger-1 inline-flex items-center gap-2 rounded-full bg-emerald-800/60 px-3.5 py-1 text-xs font-medium text-emerald-200 ring-1 ring-emerald-500/30">
            <Leaf size={14} />
            Farm-to-Table Organic Marketplace
          </div>
          <motion.h2
            className="text-4xl font-bold leading-tight tracking-tight"
            initial="hidden"
            animate="visible"
            variants={{
              hidden: {},
              visible: { transition: { staggerChildren: 0.06, delayChildren: 0.1 } },
            }}
          >
            {"Fresh from local soil to your kitchen table.".split(" ").map((word, idx) => (
              <motion.span
                key={`${word}-${idx}`}
                className="inline-block mr-[0.25em] last:mr-0"
                variants={{
                  hidden: { opacity: 0, y: 14 },
                  visible: {
                    opacity: 1,
                    y: 0,
                    transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] },
                  },
                }}
              >
                {word}
              </motion.span>
            ))}
          </motion.h2>
          <p className="animate-fade-up stagger-3 text-base leading-relaxed text-emerald-100/80">
            Connect directly with verified organic farmers in your community.
            Browse seasonal harvests, place orders, and support sustainable
            agriculture.
          </p>

          <div className="grid gap-4 pt-4">
            <div className="animate-fade-up stagger-4 interactive-card flex items-start gap-3 rounded-xl border border-emerald-500/15 bg-white/5 p-3 hover:border-emerald-400/35 hover:bg-white/10">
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
            <div className="animate-fade-up stagger-5 interactive-card flex items-start gap-3 rounded-xl border border-emerald-500/15 bg-white/5 p-3 hover:border-emerald-400/35 hover:bg-white/10">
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

          <div className="animate-fade-up stagger-6 flex flex-wrap gap-2 pt-2">
            <span className="interactive-btn rounded-full border border-emerald-400/25 bg-emerald-900/60 px-3 py-1 text-xs font-medium text-emerald-200">
              100% Organic Certified
            </span>
            <span className="interactive-btn rounded-full border border-emerald-400/25 bg-emerald-900/60 px-3 py-1 text-xs font-medium text-emerald-200">
              Direct Farmer Payouts
            </span>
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

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            className="rounded-2xl border border-stone-200/80 bg-white p-8 shadow-xl shadow-stone-900/5"
          >
            <div className="mb-6">
              <h1 className="text-2xl font-bold tracking-tight text-stone-900">
                Welcome back
              </h1>
              <p className="mt-1.5 text-sm text-stone-500">
                Sign in to your account to continue
              </p>
            </div>

            <AnimatePresence mode="wait">
              {serverError && (
                <motion.div
                  key={serverError}
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2 }}
                  className="mb-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700"
                >
                  <AlertCircle size={18} className="mt-0.5 shrink-0" />
                  <span>{serverError}</span>
                </motion.div>
              )}
            </AnimatePresence>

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

              <motion.button
                type="submit"
                whileHover={{ y: -1, scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
                transition={{ type: "spring", stiffness: 420, damping: 24 }}
                disabled={isSubmitting}
                className="btn-shine mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-emerald-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSubmitting ? "Signing in..." : "Sign In"}
                {!isSubmitting && <ArrowRight size={16} />}
              </motion.button>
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
          </motion.div>
        </div>
      </div>
    </div>
    </MotionConfig>
  );
}
