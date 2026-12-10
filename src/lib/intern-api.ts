import { getClientApiUrl } from "@/lib/public-api-cache";

export async function internApi<T>(
  path: string,
  data?: object,
  method = "POST",
): Promise<T> {
  const response = await fetch(getClientApiUrl("/api/v1/" + path), {
    method: data ? method : "GET",
    credentials: "include",
    cache: "no-store",
    ...(data && {
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }),
  });
  if (response.status === 401) {
    window.location.assign("/login?expired=1");
    throw new Error("Please sign in again");
  }
  const body = await response.json().catch(() => null);
  if (!response.ok)
    throw new Error(
      body?.error?.message ||
        body?.message ||
        "Request failed. Please try again.",
    );
  return body as T;
}

export interface InternProfile {
  userId: string;
  track: string;
  startsAt: string;
  endsAt: string;
  headline: string;
  bio: string;
  user: { name: string; email: string; status: string };
}

export interface Attempt {
  id: string;
  kind: string;
  channel: string | null;
  url: string | null;
  liveUrl?: string | null;
  documentUrl?: string | null;
  notes: string;
  status: string;
  feedback: string | null;
  submittedAt: string;
  reviewedAt?: string | null;
}

export interface Assignment {
  id: string;
  title: string;
  brief: string;
  dueDate: string | null;
  startedAt?: string | null;
  position: number;
  state: string;
  proofStatus: string;
  attempts: Attempt[];
}

export interface BadgeItem {
  id: string;
  title: string;
  description: string;
  criteria: string;
  earned: boolean;
  earnedAt: string | null;
}

export interface PointsHistoryEntry {
  id: string;
  source: "TASK" | "BOOSTER" | "MILESTONE";
  title: string;
  delta: number;
  date: string;
}

export interface InternMetrics {
  totalPoints: number;
  currentStreak: number;
  bestStreak: number;
  verifiedTasks: number;
  totalTasks: number;
  verifiedProofs: number;
  verifiedMilestones: number;
  badges: BadgeItem[];
  earnedBadgesCount: number;
  pointsHistory: PointsHistoryEntry[];
}

export interface OnlinePresenceResponse {
  boosters: Array<{
    taskId: string;
    position: number;
    taskTitle: string;
    taskState: string;
    status: string;
    points: number;
    attempt: Attempt | null;
  }>;
  milestones: Array<{
    channel: string;
    code: string;
    title: string;
    description: string;
    points: number;
    status: string;
    attempt: Attempt | null;
  }>;
}

export interface LeaderboardEntry {
  userId: string;
  name: string;
  track: string;
  durationMonths: number;
  points: number;
  verifiedTasks: number;
  totalTasks: number;
  badgesCount: number;
  streak: number;
  rank: number;
}

export interface PortfolioAddition {
  id: string;
  category:
    | "OWN_PROJECT"
    | "OTHER_EXPERIENCE"
    | "EDUCATION"
    | "CERTIFICATION"
    | "ACHIEVEMENT";
  title: string;
  subtitle: string;
  url?: string;
  date: string;
  description: string;
  visible: boolean;
}

export interface PortfolioData {
  profile: InternProfile;
  portfolio: {
    userId: string;
    slug: string;
    published: boolean;
    photo: string | null;
    additions: PortfolioAddition[];
    hidden: string[];
  };
  verifiedWork: Array<{
    id: string;
    position: number;
    title: string;
    url: string | null;
    liveUrl: string | null;
    documentUrl: string | null;
    verifiedAt: string | null;
  }>;
  badges: BadgeItem[];
  certificates: Array<{
    id: string;
    title: string;
    issuedAt: string;
    certificateCode: string;
  }>;
  checklist: Array<{ key: string; label: string; done: boolean }>;
  completeness: number;
}

export interface LaunchpadProject {
  id: string;
  userId: string;
  assignmentId: string;
  title: string;
  stack: string;
  liveUrl: string;
  createdAt: string;
  authorName: string;
  authorTrack: string;
  viewsCount: number;
  votesCount: number;
  viewerVoted: boolean;
  viewerViewed: boolean;
}

export interface ReferralData {
  points: number;
  openReferrals: number;
  totalReferrals: number;
  totalEarningsRupees: number;
  referrals: Array<{
    id: string;
    business: string;
    contact: string;
    service: string;
    status: string;
    paidRupees: number;
    createdAt: string;
  }>;
}

export interface DocumentsData {
  profile: InternProfile;
  offerLetter: {
    ready: boolean;
    referenceCode: string;
    issuedAt: string;
    fileUrl?: string | null;
  };
  workbook: {
    ready: boolean;
    entriesCount: number;
    entries: Array<{
      id: string;
      date: string;
      summary: string;
      workPerformed: string;
      tasksCompleted?: string | null;
      hoursWorked?: number | null;
      status: string;
    }>;
  };
  completionCertificate: {
    ready: boolean;
    completionPct: number;
    issuedCertificates: Array<{
      id: string;
      title: string;
      issuedAt: string;
      certificateCode: string;
      fileUrl: string | null;
    }>;
  };
  reportCard: {
    ready: boolean;
    verifiedCount: number;
    totalTasks: number;
    attendanceDays: number;
    workReportsCount: number;
    score: number;
    tier: string;
  };
}

export const statusLabel = (value: string) =>
  ({
    AVAILABLE: "Unlocked",
    IN_PROGRESS: "In Progress",
    REQUIRED: "Required",
    VERIFIED: "Done",
    LOCKED: "Locked",
    SUBMITTED: "Submitted",
    CHANGES_REQUESTED: "Changes requested",
  })[value] || value;

export const dayLabel = (value: string) =>
  new Date(value).toLocaleDateString("en-IN", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "short",
    day: "numeric",
  });
