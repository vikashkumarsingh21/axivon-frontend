"use client";

import React, { useCallback, useEffect, useState } from "react";
import { History, RefreshCw } from "lucide-react";
import { fetchCachedJson, invalidateApiCache } from "@/lib/public-api-cache";

interface ActivityItem {
  id: string;
  action: string;
  entityType: string;
  entityId?: string | null;
  summary: string;
  createdAt: string;
  actor?: {
    id: string;
    name?: string | null;
    email?: string | null;
  } | null;
}

export function EntityActivityTimeline({
  entityType,
  entityId,
  title = "Activity Audit Trail",
}: {
  entityType: "LEAD" | "PROJECT" | "BROKER_PAYOUT" | "BROKER_KYC";
  entityId: string;
  title?: string;
}) {
  const [items, setItems] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(
    async (force = false) => {
      if (!entityId) return;
      const url = `/api/v1/activity?entityType=${encodeURIComponent(entityType)}&entityId=${encodeURIComponent(entityId)}&limit=25`;
      if (force) {
        invalidateApiCache(url);
      }
      setLoading(true);
      setError(null);
      try {
        const json = await fetchCachedJson<any>(url, {
          ttlMs: 30_000,
          credentials: "include",
        });
        setItems(Array.isArray(json?.data) ? json.data : []);
      } catch (err: any) {
        setError(err?.message || "Unable to load activity trail.");
      } finally {
        setLoading(false);
      }
    },
    [entityType, entityId]
  );

  useEffect(() => {
    load(false);
  }, [load]);

  return (
    <div className="rounded-xl bg-[#111317] border border-white/[0.08] p-5 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <History className="w-4 h-4 text-[#C2A878]" />
          <h3 className="text-sm font-semibold text-white">{title}</h3>
        </div>
        <button
          type="button"
          onClick={() => load(true)}
          className="inline-flex items-center gap-1 text-[11px] text-neutral-400 hover:text-white"
        >
          <RefreshCw className={`w-3 h-3 ${loading ? "animate-spin" : ""}`} />
          <span>Refresh</span>
        </button>
      </div>

      {error ? (
        <div className="text-xs text-red-400">{error}</div>
      ) : loading ? (
        <div className="text-xs text-neutral-500">Loading chronological activity...</div>
      ) : items.length === 0 ? (
        <div className="text-xs text-neutral-500">No recorded business events yet.</div>
      ) : (
        <div className="relative pl-4 border-l border-white/[0.08] space-y-3">
          {items.map((item) => (
            <div key={item.id} className="relative">
              <span className="absolute -left-[21px] top-1.5 w-2.5 h-2.5 rounded-full bg-[#C2A878] border-2 border-[#111317]" />
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-white/[0.05] text-[#C2A878]">
                  {item.action}
                </span>
                <span className="text-[11px] text-neutral-500">
                  {new Date(item.createdAt).toLocaleString("en-IN", {
                    day: "2-digit",
                    month: "short",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </div>
              <p className="text-xs text-neutral-200 mt-1">{item.summary}</p>
              {item.actor?.name && (
                <p className="text-[11px] text-neutral-500 mt-0.5">
                  Actor: {item.actor.name}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
