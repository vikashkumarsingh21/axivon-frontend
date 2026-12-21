"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  Loader2,
  MapPin,
  Users,
} from "lucide-react";
import { getClientApiUrl } from "@/lib/public-api-cache";
import { getErrorMessage } from "@/lib/errors/client";
import {
  CAREER_POST_STATUS_CONFIG,
  type CareerPostItem,
} from "@/components/admin/careers/types";

function ApplicationsPostRouterInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const targetPostId = String(
    searchParams.get("postId") || searchParams.get("jobId") || ""
  ).trim();

  const [posts, setPosts] = useState<CareerPostItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadPosts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(getClientApiUrl("/api/v1/admin/careers/posts"), {
        credentials: "include",
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(getErrorMessage(data) || "Failed to load career posts.");
      }
      setPosts(data.posts || data.jobs || []);
    } catch (e: unknown) {
      setError(getErrorMessage(e) || "Failed to load career posts.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (targetPostId && targetPostId.toUpperCase() !== "ALL") {
      router.replace(`/admin/careers/posts/${encodeURIComponent(targetPostId)}`);
      return;
    }
    void loadPosts();
  }, [targetPostId, router, loadPosts]);

  if (targetPostId && targetPostId.toUpperCase() !== "ALL") {
    return (
      <div className="min-h-screen bg-[#09090B] text-[#F3F5F7] flex flex-col items-center justify-center">
        <Loader2 className="w-7 h-7 text-emerald-400 animate-spin mb-3" />
        <p className="text-xs text-[#7E8997]">Opening post-scoped applicants workspace…</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#09090B] text-[#F3F5F7]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <Link
              href="/admin/careers"
              className="inline-flex items-center gap-1.5 text-xs text-[#7E8997] hover:text-white mb-2 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Careers Posts
            </Link>
            <h1 className="text-xl font-bold tracking-tight text-white">
              Select a Career Post to View Applicants
            </h1>
            <p className="text-xs text-[#7E8997] mt-1">
              Applications are strictly scoped per post. Open a post below to manage its pipeline and assign INTERN or EMPLOYEE credentials.
            </p>
          </div>
          <Link
            href="/admin/careers/settings"
            className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#111215] hover:bg-[#1B222B] border border-white/[0.08] text-[#A7B0BC] hover:text-white transition-colors"
          >
            Careers Settings
          </Link>
        </div>

        {loading ? (
          <div className="bg-[#111215] border border-white/[0.07] rounded-2xl p-12 flex flex-col items-center justify-center">
            <Loader2 className="w-7 h-7 text-emerald-400 animate-spin mb-3" />
            <p className="text-xs text-[#7E8997]">Loading posts…</p>
          </div>
        ) : error ? (
          <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs">
            {error}
          </div>
        ) : posts.length === 0 ? (
          <div className="bg-[#111215] border border-white/[0.07] rounded-2xl p-12 text-center">
            <Briefcase className="w-8 h-8 text-[#566171] mx-auto mb-3" />
            <p className="text-sm font-bold text-white mb-1">No Career Posts Yet</p>
            <p className="text-xs text-[#7E8997] mb-4">
              Create a job or internship post under Careers to start receiving applications.
            </p>
            <Link
              href="/admin/careers"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#F4F4F5] text-[#09090B] text-xs font-bold"
            >
              Go to Career Posts
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {posts.map((post) => {
              const badge =
                CAREER_POST_STATUS_CONFIG[post.status] || CAREER_POST_STATUS_CONFIG.DRAFT;
              const counts = post.statusCounts;
              const totalApps = counts?.total ?? post._count?.applications ?? 0;

              return (
                <Link
                  key={post.id}
                  href={`/admin/careers/posts/${post.id}`}
                  className="bg-[#111215] hover:bg-[#16191E] border border-white/[0.08] hover:border-emerald-500/35 rounded-2xl p-5 transition-colors flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h2 className="text-sm font-bold text-white truncate">
                          {post.title}
                        </h2>
                        <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#7E8997] mt-1">
                          <span>{post.department}</span>
                          <span>•</span>
                          <span className="text-[#D6B779]">{post.employmentType}</span>
                          <span>•</span>
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="w-3 h-3" /> {post.workArrangement}
                          </span>
                        </div>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold border shrink-0 ${badge.bg} ${badge.color}`}
                      >
                        {badge.label}
                      </span>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-white/[0.06] flex items-center justify-between gap-3 flex-wrap">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="inline-flex items-center gap-1.5 font-mono font-bold text-white">
                        <Users className="w-3.5 h-3.5 text-emerald-400" />
                        {totalApps}
                      </span>
                      {counts && (
                        <span className="text-[11px] text-[#7E8997]">
                          (New {counts.new} • Shortlisted {counts.shortlisted} • Selected{" "}
                          {counts.selected})
                        </span>
                      )}
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400">
                      Open Post <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default function AdminApplicationsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#09090B] text-[#F3F5F7] flex flex-col items-center justify-center">
          <Loader2 className="w-7 h-7 text-emerald-400 animate-spin mb-3" />
          <p className="text-xs text-[#7E8997]">Loading post selector…</p>
        </div>
      }
    >
      <ApplicationsPostRouterInner />
    </Suspense>
  );
}
