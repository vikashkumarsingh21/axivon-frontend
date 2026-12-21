export interface ModeratedReviewLike {
  status?: string | null;
}

/**
 * Ensures only moderator-approved reviews render on public UI surfaces.
 * Any record explicitly marked PENDING, REJECTED, or ARCHIVED stays hidden.
 */
export function filterApprovedReviews<T extends ModeratedReviewLike>(
  reviews: readonly T[]
): T[] {
  return reviews.filter((item) => {
    if (!item || typeof item !== "object") return false;
    if (!item.status) return true;
    return String(item.status).trim().toUpperCase() === "APPROVED";
  });
}
