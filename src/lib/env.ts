import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  SESSION_SECRET: z
    .string()
    .min(32, "SESSION_SECRET must be at least 32 characters long")
    .default(process.env.SESSION_SECRET || "axivon_frontend_session_secret_fallback_key_32_characters"),
  NEXT_PUBLIC_API_BASE_URL: z
    .string()
    .url()
    .default(
      process.env.NEXT_PUBLIC_API_BASE_URL ||
        process.env.NEXT_PUBLIC_API_URL ||
        "https://api.axivontech.in"
    ),
  NEXT_PUBLIC_API_URL: z
    .string()
    .url()
    .default(
      process.env.NEXT_PUBLIC_API_BASE_URL ||
        process.env.NEXT_PUBLIC_API_URL ||
        "https://api.axivontech.in"
    ),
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
