export const APP_URLS = {
  LOCAL_BACKEND_ORIGIN: "http://127.0.0.1:8787",
  PROD_BACKEND_ORIGIN: "https://api.axivontech.in",
  PROD_SITE_URL: "https://axivontech.in",
  PROD_MEDIA_URL: "https://media.axivontech.in",
} as const;

export const SESSION_CONFIG = {
  COOKIE_NAME: "axivon_session",
  PROD_COOKIE_DOMAIN: ".axivontech.in",
  MIN_SECRET_LENGTH: 32,
} as const;

export const AUTH_ROUTES = {
  LOGIN: "/login",
  APP_LOGIN: "/app/login",
  CHANGE_PASSWORD: "/auth/change-password",
  DASHBOARD: "/dashboard",
} as const;

export const CACHE_TTL_MS = {
  PROFILE: 120_000,
  SESSION: 60_000,
  PUBLIC_API: 120_000,
} as const;

export const POLLING_INTERVAL_MS = {
  TEAM_CHAT: 5_000,
} as const;
