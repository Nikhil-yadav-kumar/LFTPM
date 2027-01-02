import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  KeyRound,
  Mail,
  Sprout,
} from "lucide-react";
import { Link } from "react-router-dom";
import { z } from "zod";
import { authService } from "../../services/api/authService.ts";

const forgotSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
});

type ForgotFormValues = z.infer<typeof forgotSchema>;

export function ForgotPasswordPage() {
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [devToken, setDevToken] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotFormValues>({
    resolver: zodResolver(forgotSchema),
  });

  const onSubmit = async (values: ForgotFormValues) => {
    setStatusMessage(null);
    setDevToken(null);
    setCopied(false);
    const res = await authService.forgotPassword(values.email);
    setStatusMessage(res.message);
    if (res.reset_token) {
      setDevToken(res.reset_token);
    }
  };

  const handleCopyToken = async () => {
    if (!devToken) return;
    await navigator.clipboard.writeText(devToken);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-stone-50 p-6">
      <div className="animate-float-slow pointer-events-none absolute -top-32 -left-32 h-96 w-96 rounded-full bg-emerald-200/40 blur-3xl" />
      <div
        className="animate-float-slow pointer-events-none absolute -right-32 -bottom-32 h-96 w-96 rounded-full bg-amber-200/40 blur-3xl"
        style={{ animationDelay: "2s" }}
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
              <KeyRound size={20} />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-stone-900">
              Forgot password?
            </h1>
            <p className="mt-1.5 text-sm text-stone-500">
              Enter your account email and we&apos;ll generate a reset token.
            </p>
          </div>

          {statusMessage && (
            <div className="animate-fade-up mb-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
              <p className="font-medium">{statusMessage}</p>
              {devToken && (
                <div className="mt-3 flex items-center justify-between gap-2 rounded-lg border border-emerald-200 bg-white px-3 py-2">
                  <span className="truncate font-mono text-xs text-stone-700">
                    {devToken}
                  </span>
                  <button
                    type="button"
                    onClick={() => void handleCopyToken()}
                    className="interactive-btn inline-flex shrink-0 items-center gap-1 rounded-md bg-emerald-100 px-2 py-1 text-xs font-medium text-emerald-800 hover:bg-emerald-200"
                  >
                    {copied ? <Check size={13} /> : <Copy size={13} />}
                    {copied ? "Copied" : "Copy"}
                  </button>
                </div>
              )}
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

            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-shine interactive-btn flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSubmitting ? "Sending..." : "Request Reset Token"}
              {!isSubmitting && <ArrowRight size={16} />}
            </button>
          </form>

          <div className="mt-6 flex items-center justify-between border-t border-stone-100 pt-5 text-sm">
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 font-medium text-emerald-700 transition hover:text-emerald-800 hover:underline"
            >
              <ArrowLeft size={15} />
              Back to Sign In
            </Link>
            <Link
              to="/reset-password"
              className="font-medium text-stone-600 transition hover:text-stone-900 hover:underline"
            >
              Have a token?
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
