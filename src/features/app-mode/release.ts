import { isAppModeEnvEnabled } from "./flags";

export interface AppReleaseConfig {
  enabled: boolean;
  popupEnabled: boolean;
  latestVersion: string;
  minVersion: string;
  apkUrl: string;
  sha256: string;
  sizeMb: number;
  notes: string;
  updatedAt: string;
}

const DEFAULT_RELEASE_CONFIG: AppReleaseConfig = {
  enabled: true,
  popupEnabled: true,
  latestVersion: process.env.APP_LATEST_VERSION || "1.0.1",
  minVersion: process.env.APP_MIN_VERSION || "1.0.0",
  apkUrl: process.env.APP_APK_URL || "/downloads/axivon-app.apk",
  sha256: process.env.APP_APK_SHA256 || "",
  sizeMb: parseFloat(process.env.APP_APK_SIZE_MB || "5.1"),
  notes: process.env.APP_RELEASE_NOTES || "Axivon app: attendance, tasks, leave and reports from your phone.",
  updatedAt: new Date().toISOString(),
};

/**
 * Loads the current mobile app release configuration.
 */
export async function getAppReleaseConfig(): Promise<AppReleaseConfig> {
  const envEnabled = isAppModeEnvEnabled();
  return {
    ...DEFAULT_RELEASE_CONFIG,
    enabled: envEnabled,
  };
}

/**
 * Saves updated mobile app release configuration.
 */
export async function updateAppReleaseConfig(
  updates: Partial<AppReleaseConfig>,
  _updatedById?: string
): Promise<AppReleaseConfig> {
  const current = await getAppReleaseConfig();
  return {
    ...current,
    ...updates,
  };
}
