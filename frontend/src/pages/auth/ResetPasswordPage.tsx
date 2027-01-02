import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  ShieldCheck,
  Sprout,
} from "lucide-react";
import { Link } from "react-router-dom";
import { z } from "zod";
import { authService } from "../../services/api/authService.ts";

const resetSchema = z.object({
  token: z.string().min(10, "Reset token is required"),
  newPassword: z.string().min(6, "Password must be at least 6 characters"),
});

type ResetFormValues = z.infer<typeof resetSchema>;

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

export function ResetPasswordPage() {
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ResetFormValues>({
    resolver: zodResolver(resetSchema),
  });

  const passwordValue = watch("newPassword") || "";
  const strength = getPasswordStrength(passwordValue);

  const onSubmit = async (values: ResetFormValues) => {
    setMessage(null);
    setError(null);
    try {
      const res = await authService.resetPassword(
        values.token,
        values.newPassword
      );
      setMessage(res.message);
    } catch (err: unknown) {
      const detail =
        (err as { response?: { data?: { detail?: string } } })?.response?.data
          ?.detail || "Failed to reset password.";
      setError(detail);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-stone-50 p-6">
      <div className="animate-float-slow pointer-events-none absolute -top-32 -right-32 h-96 w-96 rounded-full bg-emerald-200/40 blur-3xl" />
      <div
        className="animate-float-slow pointer-events-none absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-teal-200/40 blur-3xl"
        style={{ animationDelay: "2.5s" }}
      />

      <div className="relative z-10 w-full max-w-md">
        <div className="animate-fade-up mb-6 flex items-center justify-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-700 text-white shadow-sm">
            <Sprout size={20} />
          </div>
          <span className="text-xl font-bold tracking-tight text-stone-900">
            LFTPM
          </span>
        </div>

        <div className="animate-blur-in stagger-1 rounded-2xl border border-stone-200/80 bg-white p-8 shadow-xl shadow-stone-900/5">
          <div className="mb-6">
            <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/70">
              <ShieldCheck size={20} />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-stone-900">
              Set new password
            </h1>
            <p className="mt-1.5 text-sm text-stone-500">
              Paste your reset token and choose a strong new password.
            </p>
          </div>

          {message && (
            <div className="animate-fade-up mb-5 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm text-emerald-800">
              <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
              <span>{message}</span>
            </div>
          )}
          {error && (
            <div className="animate-shake mb-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700">
              <AlertCircle size={18} className="mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-stone-700">
                Reset Token
              </label>
              <div className="relative mt-1.5">
                <KeyRound
                  size={17}
                  className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-stone-400"
                />
                <input
                  type="text"
                  {...register("token")}
                  className="w-full rounded-xl border border-stone-300 bg-white py-2.5 pr-3.5 pl-10 text-sm text-stone-900 placeholder:text-stone-400 transition focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                  placeholder="Paste token here"
                />
              </div>
              {errors.token && (
                <p className="mt-1.5 text-xs font-medium text-red-600">
                  {errors.token.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-stone-700">
                New Password
              </label>
              <div className="relative mt-1.5">
                <Lock
                  size={17}
                  className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-stone-400"
                />
                <input
                  type={showPassword ? "text" : "password"}
                  {...register("newPassword")}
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
              {errors.newPassword && (
                <p className="mt-1.5 text-xs font-medium text-red-600">
                  {errors.newPassword.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-shine interactive-btn flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSubmitting ? "Resetting..." : "Reset Password"}
              {!isSubmitting && <ArrowRight size={16} />}
            </button>
          </form>

          <div className="mt-6 border-t border-stone-100 pt-5 text-sm">
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 font-medium text-emerald-700 transition hover:text-emerald-800 hover:underline"
            >
              <ArrowLeft size={15} />
              Back to Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
