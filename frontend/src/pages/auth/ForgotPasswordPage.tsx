import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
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
    const res = await authService.forgotPassword(values.email);
    setStatusMessage(res.message);
    if (res.reset_token) {
      setDevToken(res.reset_token);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="w-full max-w-md rounded-xl bg-white p-6 shadow">
        <h1 className="text-2xl font-bold text-gray-900">Forgot Password</h1>
        <p className="mt-1 text-sm text-gray-600">
          Enter your email to generate a password reset token.
        </p>

        {statusMessage && (
          <div className="mt-4 rounded-lg bg-green-50 p-3 text-sm text-green-800">
            <p>{statusMessage}</p>
            {devToken && (
              <p className="mt-2 break-all font-mono text-xs">
                Dev reset token: {devToken}
              </p>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Email
            </label>
            <input
              type="email"
              {...register("email")}
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-green-600 focus:outline-none"
              placeholder="you@example.com"
            />
            {errors.email && (
              <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-lg bg-green-700 px-4 py-2 text-sm font-medium text-white hover:bg-green-800 disabled:opacity-50"
          >
            {isSubmitting ? "Sending..." : "Request Reset Token"}
          </button>
        </form>

        <div className="mt-4 flex justify-between text-sm">
          <Link to="/login" className="text-green-700 hover:underline">
            Back to Sign In
          </Link>
          <Link to="/reset-password" className="text-gray-600 hover:underline">
            Reset Password
          </Link>
        </div>
      </div>
    </div>
  );
}
