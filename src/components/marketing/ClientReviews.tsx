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
      <div role="img" className="flex gap-1" aria-label={`${rating} out of 5 stars`}>
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            aria-hidden="true"
            className={`h-4 w-4 ${
              star <= rating
                ? 'fill-[var(--home-accent)] text-[var(--home-accent)]'
                : 'text-[var(--home-line-strong)]'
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
    <section
      aria-label="Verified client reviews"
      className="border-t border-[var(--home-line)] py-14 sm:py-20 overflow-hidden"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-10">
          <div className="flex-1">
            <SectionHeader
              overline="Verified Reviews"
              heading={
                <>
                  What our <em className="font-serif font-normal text-[var(--home-accent)]">clients</em> say
                </>
              }
              body="Moderated feedback submitted by businesses that worked with Axivon Technologies."
              align="left"
            />
          </div>

          {stats && stats.totalReviews >= 5 && (
            <div className="flex flex-col items-start md:items-end">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-3xl font-bold text-[var(--home-ink)]">{Number(stats.averageRating || 0).toFixed(1)}</span>
                {renderStars(Math.round(Number(stats.averageRating || 0)))}
              </div>
              <p className="text-[var(--home-muted)] text-sm">Based on {stats.totalReviews} reviews</p>
            </div>
          )}
        </div>

        {reviews.length <= 2 ? (
          <div className={reviews.length === 1 ? "max-w-xl" : "grid grid-cols-1 md:grid-cols-2 gap-6"}>
            {reviews.map((review) => (
              <div key={review.id}>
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
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => moveReview(-1)}
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--home-line-strong)] bg-[var(--home-surface)] text-[var(--home-ink)] transition-colors hover:border-[var(--home-accent)] hover:text-[var(--home-accent)]"
                  aria-label="Previous review"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={() => moveReview(1)}
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--home-line-strong)] bg-[var(--home-surface)] text-[var(--home-ink)] transition-colors hover:border-[var(--home-accent)] hover:text-[var(--home-accent)]"
                  aria-label="Next review"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>

              <div className="hidden sm:block">
                <Link href="/reviews#submit-review" className="inline-flex items-center justify-center rounded-full border border-[var(--home-line-strong)] px-6 py-2.5 text-sm font-medium text-[var(--home-ink)] transition-colors hover:border-[var(--home-accent)] hover:text-[var(--home-accent)]">
                  Share Your Experience
                </Link>
              </div>
            </div>

            <div className="mt-6 sm:hidden flex justify-center">
              <Link href="/reviews#submit-review" className="inline-flex items-center justify-center rounded-full border border-[var(--home-line-strong)] px-6 py-2.5 text-sm font-medium text-[var(--home-ink)] transition-colors hover:border-[var(--home-accent)] hover:text-[var(--home-accent)]">
                Share Your Experience
              </Link>
            </div>
          </div>
        )}

        {reviews.length <= 2 && reviews.length > 0 && (
           <div className="mt-8 flex justify-center">
              <Link href="/reviews#submit-review" className="inline-flex items-center justify-center rounded-full border border-[var(--home-line-strong)] px-6 py-2.5 text-sm font-medium text-[var(--home-ink)] transition-colors hover:border-[var(--home-accent)] hover:text-[var(--home-accent)]">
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
    <div className="editorial-card flex h-full flex-col rounded-2xl p-6">
      <div role="img" className="mb-4 flex gap-1" aria-label={`${review.rating} out of 5 stars`}>
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            aria-hidden="true"
            className={`h-4 w-4 ${
              star <= review.rating
                ? 'fill-[var(--home-accent)] text-[var(--home-accent)]'
                : 'text-[var(--home-line-strong)]'
            }`}
          />
        ))}
      </div>

      <p className="mb-6 flex-1 text-[var(--home-body)] leading-relaxed">
        &ldquo;{truncatedText}&rdquo;
      </p>

      <div className="mt-auto border-t border-[var(--home-line)] pt-4">
        <div className="flex items-center gap-3">
          {review.photoUrl ? (
            <img
              src={review.photoUrl}
              alt={review.reviewerName}
              width={40}
              height={40}
              loading="lazy"
              decoding="async"
              className="h-10 w-10 rounded-full object-cover border border-[var(--home-line)]"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).style.display = "none";
              }}
            />
          ) : (
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--home-line)] bg-[var(--home-band)] text-[var(--home-muted)]">
              <User className="h-5 w-5" />
            </div>
          )}
          <div className="overflow-hidden">
            <h4 className="text-sm font-semibold text-[var(--home-ink)] truncate">{review.reviewerName}</h4>
            <div className="text-xs text-[var(--home-muted)] truncate">
              {review.designation && <span>{review.designation}</span>}
              {review.designation && review.companyName && <span> at </span>}
              {review.companyName && <span>{review.companyName}</span>}
            </div>
          </div>
        </div>
        {review.service && (
          <div className="mt-3 inline-block rounded border border-[var(--home-line)] bg-[var(--home-band)] px-2 py-1 text-xs text-[var(--home-muted)]">
            {review.service}
          </div>
        )}
      </div>
    </div>
  );
}
