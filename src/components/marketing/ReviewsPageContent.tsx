'use client';

import React, { useState, useEffect } from 'react';
import { m, AnimatePresence } from 'framer-motion';
import { Star, MessageSquare, Loader2, User, ChevronDown } from 'lucide-react';
import { SectionHeader } from '@/components/ui';
import { Badge } from '@/components/ui';
import ReviewForm from '@/components/marketing/ReviewForm';
import { fetchCachedJson } from '@/lib/public-api-cache';
import { filterApprovedReviews } from '@/lib/reviews/moderation';

interface Review {
  id: string;
  rating: number;
  reviewText: string;
  reviewerName: string;
  companyName?: string | null;
  designation?: string | null;
  service?: string | null;
  photoUrl?: string | null;
  isFeatured: boolean;
  status?: string;
  createdAt: string;
}

interface Stats {
  averageRating: number;
  totalReviews: number;
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

const SERVICES = [
  'All',
  'Website Development',
  'Web Application',
  'Mobile Application',
  'AI/ML Solutions',
  'UI/UX Design',
  'Digital Marketing',
  'SEO & SEM',
];

export default function ReviewsPageContent() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [activeFilter, setActiveFilter] = useState('All');
  const [page, setPage] = useState(1);

  const fetchReviews = async (pageNum: number, filter: string, append: boolean = false) => {
    try {
      setFetchError(null);
      if (append) {
        setLoadingMore(true);
      } else {
        setLoading(true);
      }
      
      const queryParams = new URLSearchParams({
        page: pageNum.toString(),
        limit: '12',
      });
      
      if (filter !== 'All') {
        queryParams.append('service', filter);
      }
      
      const data = await fetchCachedJson<any>(`/api/v1/public/reviews?${queryParams.toString()}`, {
        ttlMs: 120_000,
      });
      
      if (data.success || data.reviews) {
        const rawList: Review[] = Array.isArray(data.reviews) ? data.reviews : [];
        const reviewList = filterApprovedReviews(rawList);
        if (append) {
          setReviews(prev => [...prev, ...reviewList]);
        } else {
          setReviews(reviewList);
        }
        if (data.stats) setStats(data.stats);
        if (data.pagination) setPagination(data.pagination);
      } else {
        setFetchError('Unable to load client reviews right now. Please try again.');
      }
    } catch (error) {
      console.error('Error fetching reviews:', error);
      setFetchError('Unable to connect to the reviews service. Please try again.');
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  useEffect(() => {
    setPage(1);
    fetchReviews(1, activeFilter, false);
  }, [activeFilter]);

  const handleLoadMore = () => {
    if (pagination && page < pagination.totalPages) {
      const nextPage = page + 1;
      setPage(nextPage);
      fetchReviews(nextPage, activeFilter, true);
    }
  };

  const renderStars = (rating: number) => {
    return (
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`h-4 w-4 ${
              star <= rating ? 'fill-[#e8a064] text-[#e8a064]' : 'fill-transparent text-[#52525b]'
            }`}
          />
        ))}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#0f0f0f] pt-24 pb-14 sm:pt-32 sm:pb-20 lg:pb-28">
      {/* Hero Section */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        <SectionHeader
          overline="Client Testimonials"
          heading="What Our Clients Say"
          headingAs="h1"
          body="Read verified feedback from businesses and teams who have worked with Axivon Technologies. Newly submitted reviews remain pending under moderation until verified."
        />

        {/* Aggregate Stats */}
        {stats && stats.totalReviews >= 5 && (
          <m.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, ease: "easeOut" }}
            className="mt-12 flex flex-col items-center justify-center space-y-4 rounded-2xl border border-[#1E2530] bg-[#141414] p-8 text-center sm:flex-row sm:space-x-8 sm:space-y-0 sm:text-left"
          >
            <div className="flex items-center space-x-2">
              <span className="text-4xl font-heading font-extrabold text-[#F3F5F7]">{Number(stats.averageRating || 0).toFixed(1)}</span>
              <div className="flex flex-col items-start justify-center">
                <div className="flex">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`h-5 w-5 ${
                        star <= Math.round(Number(stats.averageRating || 0))
                          ? 'fill-[#e8a064] text-[#e8a064]'
                          : 'fill-transparent text-[#364152]'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-xs sm:text-sm text-[#A7B0BC] font-medium">Average Rating</span>
              </div>
            </div>
            <div className="hidden h-12 w-px bg-[#1E2530] sm:block"></div>
            <div>
              <p className="text-3xl font-heading font-extrabold text-[#F3F5F7]">{stats.totalReviews}+</p>
              <p className="text-xs sm:text-sm text-[#A7B0BC] font-medium">Verified Reviews</p>
            </div>
          </m.div>
        )}
      </section>

      {/* Filters & Reviews Grid */}
      <section className="mx-auto mt-16 max-w-7xl px-4 sm:px-6 lg:px-10">
        <div className="mb-10 flex flex-wrap gap-2">
          {SERVICES.map((service) => (
            <button
              key={service}
              onClick={() => setActiveFilter(service)}
              className={`rounded-full px-4 py-2 text-xs sm:text-sm font-semibold tracking-tight transition-colors ${
                activeFilter === service
                  ? 'bg-[#e8a064] text-[#0f0f0f]'
                  : 'bg-[#141414] text-[#A7B0BC] border border-[#1E2530] hover:text-[#F3F5F7] hover:border-[#e8a064]/50'
              }`}
            >
              {service}
            </button>
          ))}
        </div>

        {loading ? (
          <div
            role="status"
            aria-busy="true"
            aria-label="Loading client reviews"
            className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
          >
            <span className="sr-only">Loading client reviews</span>
            {[0, 1, 2].map((slot) => (
              <div
                key={slot}
                className="h-56 animate-pulse rounded-2xl border border-[#1E2530] bg-[#141414] p-6"
              />
            ))}
          </div>
        ) : fetchError && reviews.length === 0 ? (
          <div
            role="alert"
            className="flex flex-col items-center justify-center rounded-2xl border border-[#2e2620] bg-[#141414] px-6 py-16 text-center"
          >
            <MessageSquare className="mb-3 h-10 w-10 text-[#e8a064]" aria-hidden />
            <h3 className="mb-2 text-lg font-heading font-semibold text-[#F3F5F7]">
              Could Not Load Reviews
            </h3>
            <p className="mb-5 max-w-md text-sm text-[#A7B0BC]">{fetchError}</p>
            <button
              type="button"
              onClick={() => fetchReviews(1, activeFilter, false)}
              className="rounded-full bg-[#e8a064] px-5 py-2.5 text-xs font-semibold text-[#0f0f0f] transition-colors hover:bg-[#d4915c]"
            >
              Retry
            </button>
          </div>
        ) : reviews.length > 0 ? (
          <>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              <AnimatePresence>
                {reviews.map((review, index) => (
                  <m.div
                    key={review.id}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.24, delay: Math.min(index * 0.04, 0.24), ease: "easeOut" }}
                    className="flex h-full flex-col justify-between rounded-2xl border border-[#1E2530] bg-[#141414] p-6 transition-colors hover:border-[#29313B]"
                  >
                    <div>
                      <div className="mb-4 flex items-start justify-between">
                        {renderStars(review.rating)}
                        {review.service && (
                          <Badge className="text-[#A7B0BC] border-[#1E2530] bg-[#1B222B] text-xs font-mono">
                            {review.service}
                          </Badge>
                        )}
                      </div>
                      <p className="mb-6 text-sm sm:text-base text-[#A7B0BC] leading-relaxed line-clamp-6 text-pretty">
                        "{review.reviewText}"
                      </p>
                    </div>
                    
                    <div className="flex items-center gap-4 mt-auto border-t border-[#1E2530] pt-4">
                      {review.photoUrl ? (
                        <img
                          src={review.photoUrl}
                          alt={review.reviewerName}
                          width={40}
                          height={40}
                          loading="lazy"
                          decoding="async"
                          className="h-10 w-10 rounded-full object-cover border border-[#1E2530]"
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).style.display = "none";
                          }}
                        />
                      ) : (
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#1B222B] text-[#A7B0BC] border border-[#1E2530]">
                          <User className="h-5 w-5" />
                        </div>
                      )}
                      <div>
                        <p className="text-sm font-heading font-semibold text-[#F3F5F7]">{review.reviewerName}</p>
                        {(review.designation || review.companyName) && (
                          <p className="text-xs text-[#7E8997]">
                            {review.designation}
                            {review.designation && review.companyName && ' at '}
                            {review.companyName}
                          </p>
                        )}
                      </div>
                    </div>
                  </m.div>
                ))}
              </AnimatePresence>
            </div>

            {pagination && page < pagination.totalPages && (
              <div className="mt-12 flex justify-center">
                <button
                  onClick={handleLoadMore}
                  disabled={loadingMore}
                  className="group flex items-center justify-center gap-2 rounded-full border border-[#1E2530] bg-[#141414] px-6 py-3 text-sm font-semibold tracking-tight text-[#F3F5F7] transition-all hover:border-[#e8a064] hover:text-[#e8a064] disabled:opacity-50"
                >
                  {loadingMore ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                      Updating
                    </>
                  ) : (
                    <>
                      Load More
                      <ChevronDown className="h-4 w-4 transition-transform group-hover:translate-y-0.5" />
                    </>
                  )}
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-[#1E2530] bg-[#141414] py-24 text-center">
            <MessageSquare className="mb-4 h-12 w-12 text-[#566171]" />
            <h3 className="mb-2 text-xl font-heading font-semibold text-[#F3F5F7]">No reviews found</h3>
            <p className="text-[#A7B0BC]">
              {activeFilter === 'All'
                ? "We don't have any reviews yet."
                : `We don't have any reviews for ${activeFilter} yet.`}
            </p>
          </div>
        )}
      </section>

      {/* Review Submission Form Section */}
      <section className="mx-auto mt-24 max-w-4xl px-4 sm:px-6 lg:px-10">
        <div className="rounded-2xl border border-[#1E2530] bg-[#141414] p-6 sm:p-10">
          <div className="mb-8 text-center">
            <h3 className="text-2xl font-heading font-bold text-[#F3F5F7]">Share Your Experience</h3>
            <p className="mt-2 text-[#A7B0BC] text-sm sm:text-base">
              We value your feedback. Please let us know how we did.
            </p>
          </div>
          <ReviewForm />
        </div>
      </section>
    </div>
  );
}
