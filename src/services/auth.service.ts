import { apiRequest } from "../lib/api";

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface LoginResponse {
  message?: string;
  accessToken?: string;
  userId?: string;
  fullName?: string;
  email?: string;
  role?: string;
}

export const loginAdmin = (credentials: LoginCredentials) =>
  apiRequest<LoginResponse>("/api/auth/login", {
    method: "POST",
    auth: false,
    body: JSON.stringify(credentials),
  });
