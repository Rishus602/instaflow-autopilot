export type TriggerType = "comment" | "dm";
export type MatchMode = "contains" | "exact" | "any";

export interface AutomationRule {
  id: string;
  name: string;
  enabled: boolean;
  triggerType: TriggerType;
  matchMode: MatchMode;
  keywords: string[];
  publicReply?: string; // For comment triggers: public reply under the comment
  dmMessage: string; // DM sent to the user (or private reply to comment)
  postId?: string; // Optional: restrict to a specific IG media ID
  triggerCount: number;
  createdAt: string;
}

export type MediaType = "IMAGE" | "REELS" | "CAROUSEL";
export type PostStatus = "scheduled" | "published" | "failed" | "draft";

export interface ScheduledPost {
  id: string;
  mediaType: MediaType;
  mediaUrl: string;
  carouselUrls?: string[];
  theme?: string;
  hook?: string;
  script?: string;
  videoSearchQuery?: string;
  motionStyle?: string;
  audioVibe?: string;
  caption: string;
  hashtags: string[];
  seoScore?: number;
  scheduledFor: string; // ISO timestamp
  status: PostStatus;
  igMediaId?: string;
  error?: string;
  createdAt: string;
  publishedAt?: string;
  likesCount?: number;
  commentsCount?: number;
  reachCount?: number;
  optimizedAt?: string;
}

export interface AutopilotConfig {
  enabled: boolean;
  niche: string;
  targetAudience: string;
  ctaKeyword: string;
  postsPerDay: number;
  preferredHoursUtc: number[]; // e.g. [8, 14, 19]
  autoReplenishThresholdDays: number;
  publicBaseUrl: string; // Used for /api/media/card URLs
  lastOptimizedAt?: string;
  winningTheme?: string;
}

export interface OptimizationInsight {
  id: string;
  timestamp: string;
  winningTheme: string;
  avgEngagement: number;
  postsUpdated: number;
  summary: string;
}

export interface ActivityLog {
  id: string;
  type: "comment_reply" | "dm_sent" | "post_published" | "webhook_received" | "error";
  username?: string;
  ruleName?: string;
  message: string;
  timestamp: string;
}

export interface AppSettings {
  accountId: string;
  accessToken: string;
  verifyToken: string;
  appSecret: string;
  geminiApiKey: string;
  demoMode: boolean;
}

export interface DatabaseSchema {
  rules: AutomationRule[];
  posts: ScheduledPost[];
  logs: ActivityLog[];
  settings: AppSettings;
  autopilot: AutopilotConfig;
  insights: OptimizationInsight[];
}

export interface MediaInsightItem {
  id: string;
  caption: string;
  media_type: string;
  permalink: string;
  timestamp: string;
  like_count: number;
  comments_count: number;
  media_url?: string;
}

export interface AccountAnalytics {
  connected: boolean;
  username: string;
  name: string;
  followersCount: number;
  followsCount: number;
  mediaCount: number;
  reach28d: number;
  impressions28d: number;
  profileViews28d: number;
  engagementRate: number;
  recentMedia: MediaInsightItem[];
}
