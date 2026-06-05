import { api } from "./api";

export interface User {
  id: string;
  email: string;
  name: string;
  avatar_url: string | null;
  referral_code: string;
}

export async function getMe(): Promise<User | null> {
  try {
    return await api.get<User>("/auth/me/");
  } catch {
    return null;
  }
}

export async function logout(): Promise<void> {
  await api.post("/auth/logout/", {});
}
