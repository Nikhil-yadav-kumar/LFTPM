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

  const onSubmit = async (values: RegisterFormValues) => {
    setServerError(null);
    try {
      await registerUser(
        values.email,
        values.fullName,
        values.password,
        values.role
      );
      navigate("/login");
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { detail?: string } } })?.response?.data
          ?.detail || "Registration failed. Please try again.";
      setServerError(message);
    }
  };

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
            Join the Local Harvest
          </div>
          <h2 className="text-4xl font-bold leading-tight tracking-tight">
            Grow, share, and enjoy real organic food.
          </h2>
          <p className="text-base leading-relaxed text-emerald-100/80">
            Whether you&apos;re shopping for your family&apos;s weekly produce
            or selling fresh harvests from your farm, LFTPM connects you
            directly.
          </p>

          <div className="grid grid-cols-2 gap-4 pt-2">
            <div className="rounded-xl bg-emerald-900/50 p-4 ring-1 ring-emerald-500/20">
              <ShoppingBag className="mb-2 text-emerald-300" size={20} />
              <p className="text-sm font-semibold">For Consumers</p>
              <p className="mt-1 text-xs text-emerald-100/70">
                Order seasonal, pesticide-free produce directly from nearby
                growers.
              </p>
            </div>
            <div className="rounded-xl bg-emerald-900/50 p-4 ring-1 ring-emerald-500/20">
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

          <div className="rounded-2xl border border-stone-200/80 bg-white p-8 shadow-xl shadow-stone-900/5">
            <div className="mb-6">
              <h1 className="text-2xl font-bold tracking-tight text-stone-900">
                Sign up
              </h1>
              <p className="mt-1.5 text-sm text-stone-500">
                Get started with LFTPM in under a minute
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
                  <button
                    type="button"
                    onClick={() =>
                      setValue("role", "consumer", { shouldValidate: true })
                    }
                    className={`flex flex-col items-start rounded-xl border p-3 text-left transition ${
                      selectedRole === "consumer"
                        ? "border-emerald-600 bg-emerald-50/70 ring-2 ring-emerald-500/20"
                        : "border-stone-200 bg-white hover:border-stone-300"
                    }`}
                  >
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
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setValue("role", "farmer", { shouldValidate: true })
                    }
                    className={`flex flex-col items-start rounded-xl border p-3 text-left transition ${
                      selectedRole === "farmer"
                        ? "border-emerald-600 bg-emerald-50/70 ring-2 ring-emerald-500/20"
                        : "border-stone-200 bg-white hover:border-stone-300"
                    }`}
                  >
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
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSubmitting ? "Signing up..." : "Sign Up"}
                {!isSubmitting && <ArrowRight size={16} />}
              </button>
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
          </div>
        </div>
      </div>
    </div>
  );
}
