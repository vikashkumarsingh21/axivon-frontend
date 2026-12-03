import { z } from "zod";
import { getBackendBaseUrl } from "./api-url";

const resolvedBackendOrigin = getBackendBaseUrl();

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  SESSION_SECRET: z
    .string()
    .default(
      process.env.SESSION_SECRET ||
        (process.env.NODE_ENV === "production"
          ? ""
          : "axivon_frontend_session_secret_fallback_key_32_characters")
    ),
  NEXT_PUBLIC_API_BASE_URL: z
    .string()
    .url()
    .default(resolvedBackendOrigin),
  NEXT_PUBLIC_API_URL: z
    .string()
    .url()
    .default(resolvedBackendOrigin),
  NEXT_PUBLIC_MEDIA_URL: z
    .string()
    .url()
    .default(process.env.NEXT_PUBLIC_MEDIA_URL || "https://media.axivontech.in"),
  NEXT_PUBLIC_SITE_URL: z
    .string()
    .url()
    .default(process.env.NEXT_PUBLIC_SITE_URL || "https://axivontech.in"),
});

const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
  console.error("❌ Invalid environment variables:", parsedEnv.error.format());
  throw new Error("Invalid environment variables");
}

export const env = parsedEnv.data;
