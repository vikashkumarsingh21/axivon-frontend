"use client";

import { useEffect, useRef, useCallback } from "react";
import { usePathname } from "next/navigation";
import { useAppMode } from "./useAppMode";

export interface SharedPollerOptions {
  onPoll: () => Promise<void> | void;
  baseIntervalMs?: number; // Minimum cooldown ms (default 60000ms = 60 seconds)
  enabled?: boolean;
}

/**
 * Event-Driven Notification & Unread Badge Fetcher
 *
 * Optimized specifically for Vercel Serverless (Hobby Plan compliant):
 * 1. Zero Aggressive Background Polling: Eliminates background polling loops
 *    that waste serverless execution quotas while users leave browser tabs idle.
 * 2. Event-Driven on Focus: Listens to the Page Visibility API (`visibilitychange`). When the
 *    user returns to the tab, notifications are refreshed.
 * 3. Strict Client-Side Cooldown: Enforces a minimum 60-second cooldown so rapid tab switching
 *    does not trigger redundant serverless API invocations.
 * 4. Safe Route Guard: Never triggers on /login or when disabled.
 */
export function useSharedPoller({
  onPoll,
  baseIntervalMs = 60000,
  enabled = true,
}: SharedPollerOptions) {
  const { isAppMode } = useAppMode();
  const pathname = usePathname();

  const minCooldown = Math.max(60000, baseIntervalMs);
  const lastFetchTimeRef = useRef<number>(0);
  const isFetchingRef = useRef<boolean>(false);
  const onPollRef = useRef<() => Promise<void> | void>(onPoll);

  const isLoginRoute = pathname === "/login";

  // Keep latest callback reference
  useEffect(() => {
    onPollRef.current = onPoll;
  }, [onPoll]);

  const executeFetch = useCallback(
    async (force = false) => {
      if (!enabled || isLoginRoute) return;
      if (typeof document !== "undefined" && document.visibilityState === "hidden") return;
      if (isFetchingRef.current) return;

      const now = Date.now();
      if (!force && now - lastFetchTimeRef.current < minCooldown) {
        return; // Guarded by minimum cooldown
      }

      isFetchingRef.current = true;
      try {
        await onPollRef.current();
        lastFetchTimeRef.current = Date.now();
      } catch (err) {
        console.error("[useSharedPoller] Fetch error:", err);
      } finally {
        isFetchingRef.current = false;
      }
    },
    [enabled, isLoginRoute, minCooldown]
  );

  useEffect(() => {
    if (!enabled || isLoginRoute) return;

    // Initial fetch on mount
    executeFetch(true);

    // Event-Driven: trigger when browser tab becomes visible
    const handleVisibilityChange = () => {
      if (typeof document !== "undefined" && document.visibilityState === "visible") {
        executeFetch(false);
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [enabled, isLoginRoute, executeFetch]);

  return {
    refetch: () => executeFetch(true),
  };
}
