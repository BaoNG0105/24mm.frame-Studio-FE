import axios, { AxiosError } from "axios";
import { useAuthStore } from "@/stores/authStore";

const baseURL = import.meta.env.VITE_API_URL?.trim();
const authEndpoints = new Set(["/auth/login", "/auth/register"]);

const api = axios.create({
  baseURL,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  const isAuthRequest = config.method === "post" && authEndpoints.has(config.url);

  if (!baseURL) {
    throw new AxiosError("VITE_API_URL is not configured.", AxiosError.ERR_BAD_OPTION_VALUE, config);
  }

  const token = useAuthStore.getState().accessToken;

  if (token && !isAuthRequest) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export default api;
