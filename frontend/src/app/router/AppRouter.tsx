import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "../providers/AuthProvider";
import { ForgotPasswordPage } from "../../pages/auth/ForgotPasswordPage";
import { LoginPage } from "../../pages/auth/LoginPage";
import { SignupPage } from "../../pages/auth/SignupPage";
import { ResetPasswordPage } from "../../pages/auth/ResetPasswordPage";
import { DashboardPage } from "../../pages/dashboard/DashboardPage";

export function AppRouter() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
