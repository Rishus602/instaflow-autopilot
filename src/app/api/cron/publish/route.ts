import { NextRequest, NextResponse } from "next/server";
import { fetchAccountAnalytics, publishInstagramPost } from "@/lib/instagram-api";
import {
  appendInsight,
  appendLog,
  getPosts,
  readDb,
  savePost,
  writeDb,
} from "@/lib/store";
import {
  analyzeAndOptimizeQueue,
  generateMonthSchedule,
  needsReplenishment,
} from "@/lib/viral-engine";

async function runDuePosts(req: NextRequest) {
  const expectedSecret = process.env.CRON_SECRET;
  if (expectedSecret) {
    const authHeader = req.headers.get("authorization");
    const querySecret = new URL(req.url).searchParams.get("secret");
    if (authHeader !== `Bearer ${expectedSecret}` && querySecret !== expectedSecret) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  const now = Date.now();
  const { settings } = readDb();
  const duePosts = getPosts().filter(
    (p) => p.status === "scheduled" && new Date(p.scheduledFor).getTime() <= now
  );

  const results: Array<{ id: string; status: string; error?: string }> = [];

  for (const post of duePosts) {
    const fullCaption = [post.caption, post.hashtags.join(" ")].filter(Boolean).join("\n\n");

    if (settings.demoMode || !settings.accessToken || !settings.accountId) {
      savePost({
        ...post,
        status: "published",
        igMediaId: `demo_cron_${Date.now()}`,
        publishedAt: new Date().toISOString(),
        likesCount: Math.floor(80 + Math.random() * 420),
        commentsCount: Math.floor(8 + Math.random() * 45),
        reachCount: Math.floor(1200 + Math.random() * 8500),
      });
      appendLog({
        type: "post_published",
        message: `[Demo Cron] Auto-published scheduled ${post.mediaType}: "${post.caption.slice(0, 40)}..."`,
      });
      results.push({ id: post.id, status: "published" });
      continue;
    }

    try {
      const res = await publishInstagramPost(
        { accountId: settings.accountId, accessToken: settings.accessToken },
        {
          mediaType: post.mediaType,
          mediaUrl: post.mediaUrl,
          carouselUrls: post.carouselUrls,
          caption: fullCaption,
        }
      );
      savePost({
        ...post,
        status: "published",
        igMediaId: res.id,
        publishedAt: new Date().toISOString(),
        error: undefined,
      });
      appendLog({
        type: "post_published",
        message: `Cron auto-published ${post.mediaType} (IG ID: ${res.id})`,
      });
      results.push({ id: post.id, status: "published" });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Unknown publish error";
      savePost({ ...post, status: "failed", error: msg });
      appendLog({ type: "error", message: `Cron publish failed for ${post.id}: ${msg}` });
      results.push({ id: post.id, status: "failed", error: msg });
    }
  }

  // Autonomous Loop: Sync live metrics, optimize upcoming SEO, and replenish 30-day queue if low
  const db = readDb();
  let replenishedCount = 0;
  let optimizationSummary: string | null = null;

  if (db.autopilot.enabled) {
    try {
      const analytics = await fetchAccountAnalytics(
        { accountId: db.settings.accountId, accessToken: db.settings.accessToken },
        db.settings.demoMode
      );
      const mediaMap = new Map(analytics.recentMedia.map((m) => [m.id, m]));
      db.posts = db.posts.map((p) => {
        const live = p.igMediaId ? mediaMap.get(p.igMediaId) : undefined;
        return live
          ? { ...p, likesCount: live.like_count, commentsCount: live.comments_count }
          : p;
      });
    } catch {
      // Ignore transient analytics fetch error
    }

    const { updatedPosts, insight, winningTheme } = analyzeAndOptimizeQueue(
      db.posts,
      db.autopilot
    );
    db.posts = updatedPosts;
    db.autopilot = {
      ...db.autopilot,
      winningTheme,
      lastOptimizedAt: new Date().toISOString(),
    };
    optimizationSummary = insight.summary;

    if (needsReplenishment(db.posts, db.autopilot.autoReplenishThresholdDays)) {
      const nextMonth = generateMonthSchedule(db.autopilot, db.posts, 30);
      db.posts = [...db.posts, ...nextMonth];
      replenishedCount = nextMonth.length;
    }

    writeDb(db);

    if (insight.postsUpdated > 0) {
      appendInsight(insight);
    }
    if (replenishedCount > 0) {
      appendLog({
        type: "post_published",
        message: `24/7 Autopilot auto-replenished ${replenishedCount} new scheduled posts!`,
      });
    }
  }

  return NextResponse.json({
    checkedAt: new Date().toISOString(),
    processed: results.length,
    results,
    replenishedCount,
    optimizationSummary,
  });
}

export async function GET(req: NextRequest) {
  return runDuePosts(req);
}

export async function POST(req: NextRequest) {
  return runDuePosts(req);
}
