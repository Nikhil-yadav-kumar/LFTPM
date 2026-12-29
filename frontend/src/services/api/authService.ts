import { api, setAccessToken } from "./api.ts";

export interface AuthUser {
  id: string;
  email: string;
  full_name: string;
  role: string;
  is_active: boolean;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
  user: AuthUser;
}

export interface MessageResponse {
  message: string;
  reset_token?: string | null;
}

export const authService = {
  async register(
    email: string,
    fullName: string,
    password: string,
    role: "consumer" | "farmer" = "consumer"
  ): Promise<TokenResponse> {
    const res = await api.post<TokenResponse>("/auth/signup", {
      email,
      full_name: fullName,
      password,
      role,
    });
    setAccessToken(res.data.access_token);
    return res.data;
  },

  async login(email: string, password: string): Promise<TokenResponse> {
    const res = await api.post<TokenResponse>("/auth/login", {
      email,
      password,
    });
    setAccessToken(res.data.access_token);
    return res.data;
  },

  async refresh(): Promise<TokenResponse> {
    const res = await api.post<TokenResponse>("/auth/refresh");
    setAccessToken(res.data.access_token);
    return res.data;
  },

  async logout(): Promise<void> {
    try {
      await api.post("/auth/logout");
    } finally {
      setAccessToken(null);
    }
  },

  async forgotPassword(email: string): Promise<MessageResponse> {
    const res = await api.post<MessageResponse>("/auth/forgot-password", {
      email,
    });
    return res.data;
  },

  async resetPassword(
    token: string,
    newPassword: string
  ): Promise<MessageResponse> {
    const res = await api.post<MessageResponse>("/auth/reset-password", {
      token,
      new_password: newPassword,
    });
    return res.data;
  },

  async getMe(): Promise<AuthUser> {
    const res = await api.get<AuthUser>("/auth/me");
    return res.data;
  },
};
