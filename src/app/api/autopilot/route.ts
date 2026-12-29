import { NextRequest, NextResponse } from "next/server";
import { fetchAccountAnalytics } from "@/lib/instagram-api";
import { fetchVerticalMotionVideo } from "@/lib/pexels";
import {
  appendInsight,
  appendLog,
  readDb,
  updateAutopilot,
  writeDb,
} from "@/lib/store";
import type { AutopilotConfig } from "@/lib/types";
import {
  analyzeAndOptimizeQueue,
  generateMonthSchedule,
} from "@/lib/viral-engine";

export async function GET() {
  const db = readDb();
  return NextResponse.json({
    autopilot: db.autopilot,
    insights: db.insights,
  });
}

export async function POST(req: NextRequest) {
  const body = (await req.json()) as {
    action?: "save_config" | "generate_month" | "analyze_optimize";
    config?: Partial<AutopilotConfig>;
    days?: number;
  };

  const db = readDb();

  if (body.action === "save_config" && body.config) {
    const updated = updateAutopilot(body.config);
    return NextResponse.json({ ok: true, autopilot: updated });
  }

  if (body.action === "generate_month") {
    const days = Math.min(Math.max(body.days || 30, 1), 60);
    const baseUrl =
      body.config?.publicBaseUrl ||
      db.autopilot.publicBaseUrl ||
      req.nextUrl.origin;

    const mergedConfig = updateAutopilot({
      ...(body.config || {}),
      publicBaseUrl: baseUrl,
    });

    const latestDb = readDb();
    const newPosts = generateMonthSchedule(mergedConfig, latestDb.posts, days);

    // If free Pexels API key is configured, attach real 9:16 vertical motion MP4 URLs
    const pexelsKey = process.env.PEXELS_API_KEY;
    if (pexelsKey) {
      for (const post of newPosts) {
        if (post.videoSearchQuery) {
          const mp4Url = await fetchVerticalMotionVideo(post.videoSearchQuery, pexelsKey);
          if (mp4Url) post.mediaUrl = mp4Url;
        }
      }
    }

    latestDb.posts = [...latestDb.posts, ...newPosts];
    writeDb(latestDb);

    appendLog({
      type: "post_published",
      message: `Autopilot generated & scheduled ${newPosts.length} days of motion REELS for "${mergedConfig.niche}".`,
    });

    return NextResponse.json({
      ok: true,
      generatedCount: newPosts.length,
      autopilot: mergedConfig,
    });
  }

  if (body.action === "analyze_optimize") {
    // Sync live metrics if connected
    try {
      const analytics = await fetchAccountAnalytics(
        {
          accountId: db.settings.accountId,
          accessToken: db.settings.accessToken,
        },
        db.settings.demoMode
      );
      const mediaMap = new Map(analytics.recentMedia.map((m) => [m.id, m]));
      db.posts = db.posts.map((p) => {
        const live = p.igMediaId ? mediaMap.get(p.igMediaId) : undefined;
        if (!live) return p;
        return {
          ...p,
          likesCount: live.like_count,
          commentsCount: live.comments_count,
        };
      });
    } catch {
      // Continue with existing metrics if live sync fails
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
    writeDb(db);

    const savedInsight = appendInsight(insight);
    appendLog({
      type: "webhook_received",
      message: `Autopilot SEO Optimizer: ${insight.summary}`,
    });

    return NextResponse.json({
      ok: true,
      insight: savedInsight,
      autopilot: db.autopilot,
    });
  }

  return NextResponse.json({ error: "Invalid action" }, { status: 400 });
}
