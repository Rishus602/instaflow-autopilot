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
      "3 Free AI Tools jo aapka 10 ghante ka kaam 5 minute me karenge",
      "Stop paying monthly — ye $0 AI workflow 24/7 khud chalta hai",
      "Google + AI ka ye hidden combo har creator ko pata hona chahiye",
      "100% Free AI Automation: sote hue bhi Reels & DMs automate karo",
      "Ye 1 AI workflow aapke poore mahine ka content ready kar sakta hai",
    ],
    scripts: [
      "HOOK (0-3s): Bold Yellow/White Text: 'STOP DOING THIS MANUALLY!'\nBODY (3-18s): 3-step motion breakdown: Trigger -> AI Script -> Auto-DM.\nCTA (18-25s): 'Comment {{CTA}} aur main pura setup DM kar dunga!'",
      "SCENE 1 (0-3s): Dark glowing tech UI + 'FREE $0 AI STACK'\nSCENE 2 (3-15s): Step-by-step kinetic text animation showing the workflow\nSCENE 3 (15-25s): 'Save karo & Comment {{CTA}} for full link!'",
    ],
    hashtags: [
      "#aitools",
      "#aiautomation",
      "#freeaitools",
      "#techhacks",
      "#aiworkflow",
      "#nocode",
      "#solopreneur",
      "#digitalcreator",
    ],
  },
  {
    name: "Viral Hooks & Growth",
    hooks: [
      "200 views par Reel atak jaati hai? Ye 3-second motion fix try karo",
      "Instagram SEO ka ye secret trick 2026 me reach 3x kar raha hai",
      "Viral Reels ka exact 3-line formula (Save this right now!)",
      "Comment-to-DM funnel kaise lagaye bilkul FREE me",
      "Har Reel me ye 1 galti mat karna agar reach badhani hai",
    ],
    scripts: [
      "HOOK (0-3s): Bold Kinetic Text: '200 VIEWS PROBLEM SOLVED!'\nBODY (3-18s): Fix 1: First 3s motion hook. Fix 2: Searchable SEO caption. Fix 3: Comment {{CTA}} DM magnet.\nCTA (18-25s): 'Comment {{CTA}} for the free checklist!'",
      "SCENE 1 (0-3s): 'WHY YOUR REELS STOP AT 200 VIEWS'\nSCENE 2 (3-15s): Fast-cut visual comparison with bold yellow highlights\nSCENE 3 (15-25s): 'Save & Comment {{CTA}}!'",
    ],
    hashtags: [
      "#instagramgrowth",
      "#instagramseo",
      "#viralreels",
      "#contentstrategy",
      "#creatortips",
      "#reelstips",
      "#socialmediamarketing",
      "#reachmorepeople",
    ],
  },
  {
    name: "AI Animation & Motion",
    hooks: [
      "Bina studio ke 3D & Motion Graphics Reels kaise banaye (Free Guide)",
      "Ye free AI motion workflow aapki Reels ko next level le jayega",
      "Dark aesthetic + kinetic subtitles: viral faceless Reel formula",
      "Code & AI se 3D animated Shorts banane ka sabse easy tareeka",
      "Faceless creator ho? Ye motion style 2026 me sabse zyada viral hai",
    ],
    scripts: [
      "HOOK (0-3s): 'AI MOTION REELS FOR $0'\nBODY (3-18s): Dark 9:16 canvas + glowing accent + stacked white/yellow kinetic captions.\nCTA (18-25s): 'Comment {{CTA}} aur pura setup DM me pao!'",
      "SCENE 1 (0-3s): Bold stacked subtitle hook\nSCENE 2 (3-15s): Animated motion graphics walkthrough\nSCENE 3 (15-25s): 'Save karo, baad me kaam aayega! Comment {{CTA}}'",
    ],
    hashtags: [
      "#aianimation",
      "#motiongraphics",
      "#3danimation",
      "#facelessreels",
      "#aivideo",
      "#videoediting",
      "#creatortools",
      "#aitools2026",
    ],
  },
  {
    name: "Mindset & Mistakes",
    hooks: [
      "Sirf roz post karne se page grow nahi hoga — ye system banao",
      "90% creators ye 3 mistakes karke apni reach khud kill karte hain",
      "Zero budget se apna automated creator system kaise start karein",
      "2026 me manual kaam band karo — smart automation start karo",
      "Save karo: 5 habits jo fast-growing AI pages follow karte hain",
    ],
    scripts: [
      "HOOK (0-3s): 'CONSISTENCY ALONE IS NOT ENOUGH'\nBODY (3-18s): Build an automated loop: Hook -> Value -> Comment {{CTA}} -> Auto-DM.\nCTA (18-25s): 'Comment {{CTA}} if you want my free template!'",
      "SCENE 1 (0-3s): '3 MISTAKES KILLING YOUR REACH'\nSCENE 2 (3-15s): Rapid kinetic callouts with progress bar\nSCENE 3 (15-25s): 'Save & Comment {{CTA}}!'",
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
