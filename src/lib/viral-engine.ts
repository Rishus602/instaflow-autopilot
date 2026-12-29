import type {
  AutopilotConfig,
  OptimizationInsight,
  ScheduledPost,
} from "./types";

interface ThemeBlueprint {
  name: string;
  hooks: string[];
  scripts: string[];
  hashtags: string[];
}

export const TRENDING_THEMES: ThemeBlueprint[] = [
  {
    name: "AI & Automation",
    hooks: [
      "Stop doing this manually — automate it in 5 minutes for $0",
      "The $0 AI workflow that saves me 12 hours every single week",
      "I replaced 3 paid subscriptions with this 1 free automation",
      "3 free AI tools that feel illegal to use in 2026",
      "How to run your entire content engine while you sleep",
    ],
    scripts: [
      "HOOK (0-3s): Show screen / bold text: 'Still doing this manually?'\nBODY (3-20s): Step 1: Set up the trigger. Step 2: Connect the free API. Step 3: Let it run 24/7.\nCTA (20-30s): Comment '{{CTA}}' and I'll DM you the exact workflow!",
      "SLIDE 1: The $0 Automation Stack\nSLIDE 2: Trigger (Comment/DM)\nSLIDE 3: AI Script Writer\nSLIDE 4: Auto-Scheduler\nSLIDE 5: Comment '{{CTA}}' to get the template!",
    ],
    hashtags: [
      "#aiautomation",
      "#aitools2026",
      "#productivityhacks",
      "#nocode",
      "#solopreneur",
      "#techhacks",
      "#freeaitools",
      "#workflowautomation",
    ],
  },
  {
    name: "Viral Hooks & Growth",
    hooks: [
      "Why your Reels get stuck at 200 views (and the 3-second fix)",
      "Steal my exact 3-line hook formula that doubled my reach",
      "The Instagram SEO trick nobody talks about in 2026",
      "Do THIS before you hit publish if you want more shares",
      "How to turn 1 idea into 30 days of high-retention posts",
    ],
    scripts: [
      "HOOK (0-3s): 'If your Reels stop at 200 views, watch this.'\nBODY (3-20s): Fix 1: Put your keyword in the first 125 chars. Fix 2: Visual hook in frame 1. Fix 3: Trigger comments with a DM magnet.\nCTA (20-30s): Comment '{{CTA}}' for my viral hook checklist!",
      "SLIDE 1: 200 Views vs 50K Views\nSLIDE 2: Weak Hook vs Curiosity Gap\nSLIDE 3: No SEO vs Searchable Keywords\nSLIDE 4: 'Link in bio' vs Comment '{{CTA}}'\nSLIDE 5: Save this for your next post!",
    ],
    hashtags: [
      "#instagramgrowth",
      "#instagramseo",
      "#viralreels",
      "#contentstrategy",
      "#creatortips",
      "#socialmediamarketing",
      "#reelstips",
      "#reachmorepeople",
    ],
  },
  {
    name: "Free Tools & Hacks",
    hooks: [
      "5 100% free tools every creator should bookmark today",
      "Don't pay $50/month for this — use this free alternative instead",
      "This hidden free tool makes studio-grade content in 60 seconds",
      "My zero-budget creator toolkit for 2026 (save this!)",
      "How to build a pro workflow with $0 upfront cost",
    ],
    scripts: [
      "HOOK (0-3s): 'Stop paying monthly for basic creator tools.'\nBODY (3-20s): Tool 1: Free auto-DM engine. Tool 2: Free cloud cron scheduler. Tool 3: Free AI caption studio.\nCTA (20-30s): Comment '{{CTA}}' and I'll send the full list to your DMs!",
      "SLIDE 1: $0 Creator Stack\nSLIDE 2: Design & Cards (Free)\nSLIDE 3: Scheduling (Free)\nSLIDE 4: Auto-DM Funnel (Free)\nSLIDE 5: Comment '{{CTA}}' for links!",
    ],
    hashtags: [
      "#freetools",
      "#creatorstack",
      "#digitalcreator",
      "#sidehustle",
      "#smartwork",
      "#techtools",
      "#onlinebusiness",
      "#growthhacks",
    ],
  },
  {
    name: "Mindset & Mistakes",
    hooks: [
      "The biggest mistake keeping your page invisible in 2026",
      "Unpopular opinion: consistency without strategy is a trap",
      "What I wish I knew before posting my first 100 Reels",
      "Stop chasing trends blindly — build a repeatable system instead",
      "3 habits of fast-growing accounts you can copy today",
    ],
    scripts: [
      "HOOK (0-3s): 'Consistency alone won't grow your page anymore.'\nBODY (3-20s): You need 3 things: Searchable SEO, a shareable angle, and an automated DM funnel that converts viewers.\nCTA (20-30s): Comment '{{CTA}}' if you want my system!",
      "SLIDE 1: 3 Mistakes Killing Your Reach\nSLIDE 2: Posting without a hook\nSLIDE 3: Ignoring Instagram SEO\nSLIDE 4: No comment-to-DM CTA\nSLIDE 5: Save & comment '{{CTA}}'!",
    ],
    hashtags: [
      "#creatormindset",
      "#contentcreator",
      "#growthmindset",
      "#instagramtips",
      "#buildinpublic",
      "#personalbrand",
      "#marketingtips",
      "#digitalgrowth",
    ],
  },
];

/**
 * Calculates an Instagram SEO & Virality score (0 - 100).
 */
export function calculateSeoScore(
  caption: string,
  hashtags: string[],
  ctaKeyword: string
): number {
  let score = 40;
  const firstLine = caption.split("\n")[0] || "";
  if (firstLine.length >= 20 && firstLine.length <= 125) score += 20;
  if (caption.includes("\n")) score += 10;
  if (caption.toLowerCase().includes(ctaKeyword.toLowerCase())) score += 15;
  if (hashtags.length >= 5 && hashtags.length <= 12) score += 15;
  else if (hashtags.length > 0) score += 7;
  return Math.min(100, score);
}

/**
 * Builds a public /api/media/card URL for a post.
 */
export function buildCardImageUrl(
  baseUrl: string,
  params: { title: string; subtitle: string; theme: string; badge: string }
): string {
  const cleanBase = (baseUrl || "http://localhost:3000").replace(/\/+$/, "");
  const qs = new URLSearchParams({
    title: params.title,
    subtitle: params.subtitle,
    theme: params.theme,
    badge: params.badge,
  });
  return `${cleanBase}/api/media/card?${qs.toString()}`;
}

/**
 * Generates `days` (default 30) of scheduled viral posts with scripts, SEO captions, and card URLs.
 */
export function generateMonthSchedule(
  config: AutopilotConfig,
  existingPosts: ScheduledPost[],
  days = 30
): ScheduledPost[] {
  // Start scheduling after the latest scheduled post, or tomorrow
  const scheduledTimes = existingPosts
    .filter((p) => p.status === "scheduled")
    .map((p) => new Date(p.scheduledFor).getTime());

  const latestMs =
    scheduledTimes.length > 0 ? Math.max(...scheduledTimes) : Date.now();
  const startDay = new Date(latestMs);
  startDay.setUTCHours(0, 0, 0, 0);
  startDay.setUTCDate(startDay.getUTCDate() + 1);

  const cta = (config.ctaKeyword || "LINK").toUpperCase();
  const preferredHour = config.preferredHoursUtc?.[0] ?? 13;

  // Weight toward winning theme if known
  const weightedThemes: ThemeBlueprint[] = [];
  for (const t of TRENDING_THEMES) {
    weightedThemes.push(t);
    if (config.winningTheme && t.name === config.winningTheme) {
      weightedThemes.push(t, t); // 3x weight for winning theme
    }
  }

  const generated: ScheduledPost[] = [];
  const nowIso = new Date().toISOString();

  for (let i = 0; i < days; i++) {
    const theme = weightedThemes[i % weightedThemes.length];
    const hook = theme.hooks[i % theme.hooks.length];
    const rawScript = theme.scripts[i % theme.scripts.length];
    const script = rawScript.replace(/\{\{CTA\}\}/g, cta);

    const postDate = new Date(startDay);
    postDate.setUTCDate(startDay.getUTCDate() + i);
    postDate.setUTCHours(preferredHour, 0, 0, 0);

    const caption = `${hook}

Designed for ${config.targetAudience} in ${config.niche}.

Save this post so you don't lose it, and comment "${cta}" below to get the free step-by-step setup in your DMs!`;

    const hashtags = theme.hashtags.slice(0, 8);
    const seoScore = calculateSeoScore(caption, hashtags, cta);

    const videoSearchQuery = `${theme.name.toLowerCase()} aesthetic workspace motion`;
    const motionStyle = "Fast-cut 9:16 vertical motion + kinetic hook text overlay";
    const audioVibe = "Trending upbeat lo-fi / tech synth beat";

    // Default MP4 placeholder until Pexels API or FFmpeg GitHub Action renders final MP4
    const mediaUrl = `${(config.publicBaseUrl || "https://example.com").replace(/\/+$/, "")}/reels/pending-${i + 1}.mp4`;

    generated.push({
      id: `reel_${Date.now()}_${i}_${Math.random().toString(36).slice(2, 6)}`,
      mediaType: "REELS",
      mediaUrl,
      theme: theme.name,
      hook,
      script,
      videoSearchQuery,
      motionStyle,
      audioVibe,
      caption,
      hashtags,
      seoScore,
      scheduledFor: postDate.toISOString(),
      status: "scheduled",
      createdAt: nowIso,
    });
  }

  return generated;
}

/**
 * Analyzes published posts' engagement, finds the winning theme,
 * and optimizes future scheduled posts' SEO, hashtags, and hooks.
 */
export function analyzeAndOptimizeQueue(
  posts: ScheduledPost[],
  config: AutopilotConfig
): {
  updatedPosts: ScheduledPost[];
  insight: Omit<OptimizationInsight, "id" | "timestamp">;
  winningTheme: string;
} {
  const published = posts.filter((p) => p.status === "published");
  const themeScores = new Map<string, { total: number; count: number }>();

  for (const p of published) {
    const theme = p.theme || "AI & Automation";
    const engagement = (p.likesCount || 0) + (p.commentsCount || 0) * 3 + (p.reachCount || 0) * 0.05;
    // Fallback deterministic score if live metrics aren't synced yet
    const effectiveScore = engagement > 0 ? engagement : 25;
    const prev = themeScores.get(theme) || { total: 0, count: 0 };
    themeScores.set(theme, {
      total: prev.total + effectiveScore,
      count: prev.count + 1,
    });
  }

  let winningTheme = config.winningTheme || TRENDING_THEMES[0].name;
  let bestAvg = -1;

  for (const [theme, stats] of themeScores.entries()) {
    const avg = stats.total / stats.count;
    if (avg > bestAvg) {
      bestAvg = avg;
      winningTheme = theme;
    }
  }

  const winningBlueprint =
    TRENDING_THEMES.find((t) => t.name === winningTheme) || TRENDING_THEMES[0];
  const cta = (config.ctaKeyword || "LINK").toUpperCase();
  let postsUpdated = 0;
  const nowIso = new Date().toISOString();

  const updatedPosts = posts.map((post) => {
    if (post.status !== "scheduled") return post;

    const currentScore =
      post.seoScore ?? calculateSeoScore(post.caption, post.hashtags, cta);
    if (currentScore >= 95 && post.optimizedAt) {
      return post;
    }

    // Ensure SEO CTA & winning theme hashtags are blended in
    let newCaption = post.caption;
    if (!newCaption.toLowerCase().includes(cta.toLowerCase())) {
      newCaption = `${newCaption}\n\nComment "${cta}" below to get the free resource in your DMs!`;
    }

    const mergedTags = Array.from(
      new Set([...post.hashtags, ...winningBlueprint.hashtags])
    ).slice(0, 8);

    const newScore = calculateSeoScore(newCaption, mergedTags, cta);
    postsUpdated++;

    return {
      ...post,
      caption: newCaption,
      hashtags: mergedTags,
      seoScore: newScore,
      optimizedAt: nowIso,
    };
  });

  const avgEngagement = bestAvg > 0 ? Number(bestAvg.toFixed(1)) : 0;
  const summary =
    published.length > 0
      ? `Analyzed ${published.length} published post(s). Top theme: "${winningTheme}" (avg score ${avgEngagement}). Upgraded SEO & hashtags on ${postsUpdated} upcoming post(s).`
      : `Baseline SEO & hashtag optimization applied to ${postsUpdated} upcoming post(s). Waiting for first live post metrics.`;

  return {
    updatedPosts,
    winningTheme,
    insight: {
      winningTheme,
      avgEngagement,
      postsUpdated,
      summary,
    },
  };
}

/**
 * Returns true if remaining scheduled posts are below the replenishment threshold.
 */
export function needsReplenishment(
  posts: ScheduledPost[],
  thresholdDays: number
): boolean {
  const upcomingCount = posts.filter((p) => p.status === "scheduled").length;
  return upcomingCount < thresholdDays;
}
