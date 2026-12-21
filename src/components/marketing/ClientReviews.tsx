'use client';

import { useState, useEffect, useRef } from 'react';

import { Star, ChevronLeft, ChevronRight, User } from 'lucide-react';
import Link from 'next/link';
import { SectionHeader } from '@/components/ui';
import { fetchCachedJson } from '@/lib/public-api-cache';
import { filterApprovedReviews } from '@/lib/reviews/moderation';

interface Review {
  id: string;
  rating: number;
  reviewText: string;
  reviewerName: string;
  companyName?: string;
  designation?: string;
  service?: string;
  photoUrl?: string;
  isFeatured: boolean;
  status?: string;
  createdAt: string;
}

interface ReviewStats {
  averageRating: number;
  totalReviews: number;
}

interface ApiResponse {
  success: boolean;
  reviews: Review[];
  stats: ReviewStats;
}

export default function ClientReviews() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [stats, setStats] = useState<ReviewStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const railRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let isCancelled = false;
    const fetchReviews = async () => {
      try {
        const data: any = await fetchCachedJson('/api/v1/public/reviews?limit=9', {
          ttlMs: 120_000,
        });
        if (isCancelled) return;
        if (data.success || data.reviews) {
          const list: Review[] = Array.isArray(data.reviews) ? data.reviews : [];
          setReviews(filterApprovedReviews(list));
          if (data.stats) setStats(data.stats);
        } else {
          setError(true);
        }
      } catch (error) {
        if (!isCancelled) {
          console.error('Failed to fetch reviews:', error);
          setError(true);
        }
      } finally {
        if (!isCancelled) {
          setLoading(false);
        }
      }
    };

    fetchReviews();
    return () => {
      isCancelled = true;
    };
  }, []);

  function moveReview(direction: number) {
    const rail = railRef.current;
    const card = rail?.firstElementChild;
    if (!rail || !card) return;
    const end = rail.scrollWidth - rail.clientWidth;
    const step = card.getBoundingClientRect().width + parseFloat(getComputedStyle(rail).columnGap);
    const target = direction > 0 && rail.scrollLeft >= end - 1 ? 0
      : direction < 0 && rail.scrollLeft <= 1 ? end : rail.scrollLeft + direction * step;
    rail.scrollTo({ left: target, behavior: "auto" });
  }

  const renderStars = (rating: number) => {
    return (
      <div className="flex gap-1" aria-label={`${rating} out of 5 stars`}>
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`h-4 w-4 ${
              star <= rating ? 'fill-[#e8a064] text-studio-accent' : 'text-[#303030]'
            }`}
          />
        ))}
      </div>
    );
  };

  // Homepage conditional render: hide the entire section if zero approved reviews exist.
  // It will reappear automatically once approved reviews are returned.
  if (error || loading || reviews.length === 0) {
    return null;
  }

  return (
    <section className="py-12 sm:py-16 lg:py-20 overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-10">
          <div className="flex-1">
            <SectionHeader
              overline="Client Reviews"
              heading={<>What Our <span className="text-studio-accent">Clients</span> Say</>}
              body="Real experiences from people and businesses who have worked with AXIVON."
              align="left"
            />
          </div>

          {stats && stats.totalReviews >= 5 && (
            <div className="flex flex-col items-start md:items-end">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-3xl font-bold text-studio-ink">{Number(stats.averageRating || 0).toFixed(1)}</span>
                {renderStars(Math.round(Number(stats.averageRating || 0)))}
              </div>
              <p className="text-studio-muted text-sm">Based on {stats.totalReviews} reviews</p>
            </div>
          )}
        </div>

        {reviews.length <= 2 ? (
          <div className="flex flex-col md:flex-row justify-center gap-6">
            {reviews.map((review) => (
              <div key={review.id} className="w-full md:w-[calc(50%-12px)] mx-auto max-w-md">
                <ReviewCard review={review} />
              </div>
            ))}
          </div>
        ) : (
          <div className="relative">
            <div ref={railRef} className="review-rail flex gap-6 overflow-x-auto snap-x snap-mandatory motion-safe:scroll-smooth" aria-label="Client reviews" tabIndex={0}>
                {reviews.map((review) => (
                  <div key={review.id} className="basis-full md:basis-[calc(50%-12px)] lg:basis-[calc((100%-48px)/3)] min-w-0 shrink-0 snap-start">
                    <ReviewCard review={review} />
                  </div>
                ))}

            </div>

            <div className="mt-8 flex items-center justify-between">
              <div className="flex gap-4">
                <button
                  onClick={() => moveReview(-1)}
                  className="flex h-12 w-12 items-center justify-center rounded-full border border-[#e8a064] text-studio-accent transition-colors hover:bg-[rgba(232,160,100,0.1)] focus:outline-none"
                  aria-label="Previous review"
                >
                  <ChevronLeft className="h-6 w-6" />
                </button>
                <button
                  onClick={() => moveReview(1)}
                  className="flex h-12 w-12 items-center justify-center rounded-full border border-[#e8a064] text-studio-accent transition-colors hover:bg-[rgba(232,160,100,0.1)] focus:outline-none"
                  aria-label="Next review"
                >
                  <ChevronRight className="h-6 w-6" />
                </button>
              </div>

              <div className="hidden sm:block">
                <Link href="/reviews#submit-review" className="inline-flex items-center justify-center rounded-full border border-[#e8a064] text-studio-accent px-6 py-2.5 text-sm font-medium transition-colors hover:bg-[rgba(232,160,100,0.1)]">
                  Share Your Experience
                </Link>
              </div>
            </div>

            <div className="mt-6 sm:hidden flex justify-center">
              <Link href="/reviews#submit-review" className="inline-flex items-center justify-center rounded-full border border-[#e8a064] text-studio-accent px-6 py-2.5 text-sm font-medium transition-colors hover:bg-[rgba(232,160,100,0.1)]">
                Share Your Experience
              </Link>
            </div>
          </div>
        )}

        {reviews.length <= 2 && reviews.length > 0 && (
           <div className="mt-8 flex justify-center">
              <Link href="/reviews#submit-review" className="inline-flex items-center justify-center rounded-full border border-[#e8a064] text-studio-accent px-6 py-2.5 text-sm font-medium transition-colors hover:bg-[rgba(232,160,100,0.1)]">
                Share Your Experience
              </Link>
           </div>
        )}
      </div>
    </section>
  );
}

function ReviewCard({ review }: { review: Review }) {
  const truncatedText = review.reviewText.length > 150
    ? review.reviewText.substring(0, 150) + '...'
    : review.reviewText;

  return (
    <div className="reveal-on-scroll flex h-full flex-col rounded-2xl border border-studio-line bg-studio-panel p-6 transition-colors hover:border-[rgba(232,160,100,0.25)] hover:bg-[#1c1c1e]">
      <div className="mb-4 flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`h-4 w-4 ${
              star <= review.rating ? 'fill-[#e8a064] text-studio-accent' : 'text-[#303030]'
            }`}
          />
        ))}
      </div>

      <p className="mb-6 flex-1 text-studio-muted leading-relaxed">
        &ldquo;{truncatedText}&rdquo;
      </p>

      <div className="mt-auto border-t border-studio-line pt-4">
        <div className="flex items-center gap-3">
          {review.photoUrl ? (
            <img
              src={review.photoUrl}
              alt={review.reviewerName}
              width={40}
              height={40}
              loading="lazy"
              decoding="async"
              className="h-10 w-10 rounded-full object-cover border border-studio-line"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).style.display = "none";
              }}
            />
          ) : (
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#262626] text-studio-muted">
              <User className="h-5 w-5" />
            </div>
          )}
          <div className="overflow-hidden">
            <h4 className="text-sm font-medium text-studio-ink truncate">{review.reviewerName}</h4>
            <div className="text-xs text-studio-muted truncate">
              {review.designation && <span>{review.designation}</span>}
              {review.designation && review.companyName && <span> at </span>}
              {review.companyName && <span>{review.companyName}</span>}
            </div>
          </div>
        </div>
        {review.service && (
          <div className="mt-3 inline-block rounded bg-[#262626] px-2 py-1 text-xs text-studio-muted">
            {review.service}
          </div>
        )}
      </div>
    </div>
  );
}
