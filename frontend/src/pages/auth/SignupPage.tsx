import { useState, type MouseEvent } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Leaf,
  Lock,
  Mail,
  ShoppingBag,
  Sprout,
  Tractor,
  User,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { z } from "zod";
import { useAuth } from "../../app/providers/AuthProvider";

const registerSchema = z.object({
  fullName: z.string().min(2, "Full name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  role: z.enum(["consumer", "farmer"]),
});

type RegisterFormValues = z.infer<typeof registerSchema>;

function getPasswordStrength(value: string): {
  label: string;
  color: string;
  width: string;
} {
  if (!value) return { label: "", color: "bg-stone-200", width: "w-0" };
  let score = 0;
  if (value.length >= 6) score++;
  if (value.length >= 10) score++;
  if (/[A-Z]/.test(value) && /[0-9]/.test(value)) score++;
  if (/[^A-Za-z0-9]/.test(value)) score++;

  if (score <= 1) return { label: "Weak", color: "bg-red-500", width: "w-1/4" };
  if (score === 2) return { label: "Fair", color: "bg-amber-500", width: "w-2/4" };
  if (score === 3) return { label: "Good", color: "bg-emerald-500", width: "w-3/4" };
  return { label: "Strong", color: "bg-emerald-700", width: "w-full" };
}

export function SignupPage() {
  const { registerUser } = useAuth();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { role: "consumer" },
  });

  const selectedRole = watch("role");
  const passwordValue = watch("password") || "";
  const strength = getPasswordStrength(passwordValue);

  const handleSpotlightMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - rect.top}px`);
  };

  const onSubmit = async (values: RegisterFormValues) => {
    setServerError(null);
    try {
      await registerUser(
        values.email,
        values.fullName,
        values.password,
        values.role
      );
      navigate("/dashboard");
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { detail?: string } } })?.response?.data
          ?.detail || "Registration failed. Please try again.";
      setServerError(message);
    }
  };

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
            Join the Local Harvest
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
            {"Grow, share, and enjoy real organic food.".split(" ").map((word, idx) => (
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
            Whether you&apos;re shopping for your family&apos;s weekly produce
            or selling fresh harvests from your farm, LFTPM connects you
            directly.
          </p>

          <div className="grid grid-cols-2 gap-4 pt-2">
            <div className="animate-fade-up stagger-4 interactive-card rounded-xl bg-emerald-900/50 p-4 ring-1 ring-emerald-500/20 hover:ring-emerald-400/40">
              <ShoppingBag className="mb-2 text-emerald-300" size={20} />
              <p className="text-sm font-semibold">For Consumers</p>
              <p className="mt-1 text-xs text-emerald-100/70">
                Order seasonal, pesticide-free produce directly from nearby
                growers.
              </p>
            </div>
            <div className="animate-fade-up stagger-5 interactive-card rounded-xl bg-emerald-900/50 p-4 ring-1 ring-emerald-500/20 hover:ring-emerald-400/40">
              <Tractor className="mb-2 text-emerald-300" size={20} />
              <p className="text-sm font-semibold">For Farmers</p>
              <p className="mt-1 text-xs text-emerald-100/70">
                List your harvest, manage inventory, and reach local buyers
                easily.
              </p>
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

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            className="rounded-2xl border border-stone-200/80 bg-white p-8 shadow-xl shadow-stone-900/5"
          >
            <div className="mb-6">
              <h1 className="text-2xl font-bold tracking-tight text-stone-900">
                Sign up
              </h1>
              <p className="mt-1.5 text-sm text-stone-500">
                Get started with LFTPM in under a minute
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
                  Full Name
                </label>
                <div className="relative mt-1.5">
                  <User
                    size={17}
                    className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-stone-400"
                  />
                  <input
                    type="text"
                    {...register("fullName")}
                    className="w-full rounded-xl border border-stone-300 bg-white py-2.5 pr-3.5 pl-10 text-sm text-stone-900 placeholder:text-stone-400 transition focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                    placeholder="Nikhil Yadav"
                  />
                </div>
                {errors.fullName && (
                  <p className="mt-1.5 text-xs font-medium text-red-600">
                    {errors.fullName.message}
                  </p>
                )}
              </div>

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
                <label className="block text-sm font-medium text-stone-700">
                  Password
                </label>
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
                {passwordValue && (
                  <div className="mt-2 space-y-1">
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-stone-100">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${strength.color} ${strength.width}`}
                      />
                    </div>
                    <p className="text-right text-[11px] font-medium text-stone-500">
                      Strength: {strength.label}
                    </p>
                  </div>
                )}
                {errors.password && (
                  <p className="mt-1.5 text-xs font-medium text-red-600">
                    {errors.password.message}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-stone-700">
                  I am joining as a
                </label>
                <div className="mt-1.5 grid grid-cols-2 gap-3">
                  <motion.button
                    type="button"
                    whileHover={{ y: -2, scale: 1.01 }}
                    whileTap={{ scale: 0.98 }}
                    transition={{ type: "spring", stiffness: 420, damping: 24 }}
                    onClick={() =>
                      setValue("role", "consumer", { shouldValidate: true })
                    }
                    className={`relative flex flex-col items-start rounded-xl border p-3 text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/40 ${
                      selectedRole === "consumer"
                        ? "border-emerald-600 bg-emerald-50/70 ring-2 ring-emerald-500/20"
                        : "border-stone-200 bg-white hover:border-stone-300"
                    }`}
                  >
                    {selectedRole === "consumer" && (
                      <motion.span
                        layoutId="roleSelectedIcon"
                        transition={{ type: "spring", stiffness: 420, damping: 26 }}
                        className="absolute top-2.5 right-2.5 text-emerald-700"
                      >
                        <CheckCircle2 size={16} />
                      </motion.span>
                    )}
                    <ShoppingBag
                      size={18}
                      className={
                        selectedRole === "consumer"
                          ? "text-emerald-700"
                          : "text-stone-400"
                      }
                    />
                    <span className="mt-2 text-sm font-semibold text-stone-900">
                      Consumer
                    </span>
                    <span className="text-xs text-stone-500">
                      Buy fresh produce
                    </span>
                  </motion.button>

                  <motion.button
                    type="button"
                    whileHover={{ y: -2, scale: 1.01 }}
                    whileTap={{ scale: 0.98 }}
                    transition={{ type: "spring", stiffness: 420, damping: 24 }}
                    onClick={() =>
                      setValue("role", "farmer", { shouldValidate: true })
                    }
                    className={`relative flex flex-col items-start rounded-xl border p-3 text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/40 ${
                      selectedRole === "farmer"
                        ? "border-emerald-600 bg-emerald-50/70 ring-2 ring-emerald-500/20"
                        : "border-stone-200 bg-white hover:border-stone-300"
                    }`}
                  >
                    {selectedRole === "farmer" && (
                      <motion.span
                        layoutId="roleSelectedIcon"
                        transition={{ type: "spring", stiffness: 420, damping: 26 }}
                        className="absolute top-2.5 right-2.5 text-emerald-700"
                      >
                        <CheckCircle2 size={16} />
                      </motion.span>
                    )}
                    <Tractor
                      size={18}
                      className={
                        selectedRole === "farmer"
                          ? "text-emerald-700"
                          : "text-stone-400"
                      }
                    />
                    <span className="mt-2 text-sm font-semibold text-stone-900">
                      Farmer
                    </span>
                    <span className="text-xs text-stone-500">
                      Sell your harvest
                    </span>
                  </motion.button>
                </div>
              </div>

              <motion.button
                type="submit"
                whileHover={{ y: -1, scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
                transition={{ type: "spring", stiffness: 420, damping: 24 }}
                disabled={isSubmitting}
                className="btn-shine mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-emerald-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSubmitting ? "Signing up..." : "Sign Up"}
                {!isSubmitting && <ArrowRight size={16} />}
              </motion.button>
            </form>

            <div className="mt-6 border-t border-stone-100 pt-5 text-center text-sm text-stone-600">
              Already have an account?{" "}
              <Link
                to="/login"
                className="font-semibold text-emerald-700 hover:text-emerald-800 hover:underline"
              >
                Sign In
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
    </MotionConfig>
  );
}
