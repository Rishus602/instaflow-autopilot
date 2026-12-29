import { describe, expect, it } from "vitest";
import type { AutopilotConfig, ScheduledPost } from "./types";
import {
  analyzeAndOptimizeQueue,
  calculateSeoScore,
  generateMonthSchedule,
  needsReplenishment,
} from "./viral-engine";

const baseConfig: AutopilotConfig = {
  enabled: true,
  niche: "AI Tools & Creator Growth",
  targetAudience: "Creators",
  ctaKeyword: "LINK",
  postsPerDay: 1,
  preferredHoursUtc: [13],
  autoReplenishThresholdDays: 7,
  publicBaseUrl: "https://example.vercel.app",
};

describe("viral-engine", () => {
  it("generates 30 days of scheduled REELS with motion scripts and SEO scores", () => {
    const posts = generateMonthSchedule(baseConfig, [], 30);
    expect(posts).toHaveLength(30);
    expect(posts[0].mediaType).toBe("REELS");
    expect(posts[0].status).toBe("scheduled");
    expect(posts[0].script).toContain("0-3s");
    expect(posts[0].motionStyle).toContain("Dark Noir");
    expect(posts[0].seoScore).toBeGreaterThanOrEqual(80);
  });

  it("analyzes published posts and optimizes upcoming scheduled posts", () => {
    const published: ScheduledPost = {
      id: "pub_1",
      mediaType: "IMAGE",
      mediaUrl: "https://example.com/1.png",
      theme: "Free Tools & Hacks",
      caption: "Great tools",
      hashtags: ["#freetools"],
      scheduledFor: "2026-01-01T13:00:00.000Z",
      status: "published",
      createdAt: "2026-01-01T00:00:00.000Z",
      likesCount: 500,
      commentsCount: 80,
      reachCount: 10000,
    };
    const upcoming: ScheduledPost = {
      id: "sch_1",
      mediaType: "IMAGE",
      mediaUrl: "https://example.com/2.png",
      theme: "AI & Automation",
      caption: "Simple caption without CTA",
      hashtags: ["#ai"],
      scheduledFor: "2026-02-01T13:00:00.000Z",
      status: "scheduled",
      createdAt: "2026-01-01T00:00:00.000Z",
    };

    const res = analyzeAndOptimizeQueue([published, upcoming], baseConfig);
    expect(res.winningTheme).toBe("Free Tools & Hacks");
    expect(res.insight.postsUpdated).toBe(1);
    const updatedUpcoming = res.updatedPosts.find((p) => p.id === "sch_1");
    expect(updatedUpcoming?.caption).toContain('Comment "LINK"');
    expect(updatedUpcoming?.hashtags.length).toBeGreaterThan(1);
  });

  it("detects when queue needs replenishment", () => {
    const fewPosts = generateMonthSchedule(baseConfig, [], 3);
    expect(needsReplenishment(fewPosts, 7)).toBe(true);
    const fullPosts = generateMonthSchedule(baseConfig, [], 10);
    expect(needsReplenishment(fullPosts, 7)).toBe(false);
  });

  it("computes higher SEO score for well-structured captions", () => {
    const low = calculateSeoScore("hi", [], "LINK");
    const high = calculateSeoScore(
      'Stop doing this manually in 2026!\n\nComment "LINK" below.',
      ["#a", "#b", "#c", "#d", "#e"],
      "LINK"
    );
    expect(high).toBeGreaterThan(low);
  });
});
