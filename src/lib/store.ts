import fs from "node:fs";
import path from "node:path";
import type {
  ActivityLog,
  AppSettings,
  AutopilotConfig,
  AutomationRule,
  DatabaseSchema,
  OptimizationInsight,
  ScheduledPost,
} from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "db.json");

function createDefaultData(): DatabaseSchema {
  const now = new Date();
  const inTwoHours = new Date(now.getTime() + 2 * 60 * 60 * 1000).toISOString();
  const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000).toISOString();

  return {
    rules: [
      {
        id: "rule_link_dm",
        name: "Send Free Guide on 'LINK' Comment",
        enabled: true,
        triggerType: "comment",
        matchMode: "contains",
        keywords: ["link", "guide", "free", "send"],
        publicReply: "Sent it to your DMs, @{{username}}! Check your message requests.",
        dmMessage:
          "Hey {{username}}! Thanks for commenting '{{keyword}}'. Here is your free link: https://example.com/free-guide",
        triggerCount: 14,
        createdAt: now.toISOString(),
      },
      {
        id: "rule_dm_price",
        name: "Auto-Reply to Pricing / Info DMs",
        enabled: true,
        triggerType: "dm",
        matchMode: "contains",
        keywords: ["price", "cost", "how much", "details"],
        dmMessage:
          "Hi {{username}}! Everything is 100% free to get started. Let me know if you have any questions!",
        triggerCount: 6,
        createdAt: now.toISOString(),
      },
    ],
    posts: [
      {
        id: "post_sample_1",
        mediaType: "IMAGE",
        mediaUrl: "https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=1080&q=80",
        caption: "Automating my entire workflow for $0/month. Comment 'LINK' and I will DM you the full setup!",
        hashtags: ["#automation", "#instagramtips", "#creator", "#productivity", "#nocode"],
        scheduledFor: inTwoHours,
        status: "scheduled",
        createdAt: now.toISOString(),
      },
      {
        id: "post_sample_2",
        mediaType: "REELS",
        mediaUrl: "https://example.com/sample-reel.mp4",
        caption: "3 free tools every creator should use in 2026.",
        hashtags: ["#reels", "#contentcreator", "#growth"],
        scheduledFor: tomorrow,
        status: "draft",
        createdAt: now.toISOString(),
      },
    ],
    logs: [
      {
        id: "log_init_1",
        type: "dm_sent",
        username: "alex_creates",
        ruleName: "Send Free Guide on 'LINK' Comment",
        message: "Replied to comment & sent DM triggered by keyword 'link'",
        timestamp: new Date(now.getTime() - 25 * 60 * 1000).toISOString(),
      },
      {
        id: "log_init_2",
        type: "webhook_received",
        username: "sarah.studio",
        message: "Incoming DM matched rule 'Auto-Reply to Pricing / Info DMs'",
        timestamp: new Date(now.getTime() - 70 * 60 * 1000).toISOString(),
      },
    ],
    settings: {
      accountId: process.env.INSTAGRAM_ACCOUNT_ID || "",
      accessToken: process.env.INSTAGRAM_ACCESS_TOKEN || "",
      verifyToken: process.env.INSTAGRAM_WEBHOOK_VERIFY_TOKEN || "my_free_ig_secret_2026",
      appSecret: process.env.META_APP_SECRET || "",
      geminiApiKey: process.env.GEMINI_API_KEY || "",
      demoMode: !(process.env.INSTAGRAM_ACCOUNT_ID && process.env.INSTAGRAM_ACCESS_TOKEN),
    },
    autopilot: {
      enabled: true,
      niche: "AI Tools, Tech Hacks & Creator Growth",
      targetAudience: "Creators, Freelancers & Solo Founders",
      ctaKeyword: "LINK",
      postsPerDay: 1,
      preferredHoursUtc: [13, 17],
      autoReplenishThresholdDays: 7,
      publicBaseUrl: process.env.APP_URL || "http://localhost:3000",
    },
    insights: [],
  };
}

function ensureDbFile(): DatabaseSchema {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    const initial = createDefaultData();
    fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2), "utf8");
    return initial;
  }
  const raw = fs.readFileSync(DB_PATH, "utf8");
  return JSON.parse(raw) as DatabaseSchema;
}

export function readDb(): DatabaseSchema {
  const db = ensureDbFile();
  // Allow env vars to override empty settings
  db.settings = {
    accountId: db.settings.accountId || process.env.INSTAGRAM_ACCOUNT_ID || "",
    accessToken: db.settings.accessToken || process.env.INSTAGRAM_ACCESS_TOKEN || "",
    verifyToken:
      db.settings.verifyToken ||
      process.env.INSTAGRAM_WEBHOOK_VERIFY_TOKEN ||
      "my_free_ig_secret_2026",
    appSecret: db.settings.appSecret || process.env.META_APP_SECRET || "",
    geminiApiKey: db.settings.geminiApiKey || process.env.GEMINI_API_KEY || "",
    demoMode: db.settings.demoMode,
  };
  if (!db.autopilot) {
    db.autopilot = createDefaultData().autopilot;
  }
  if (!db.insights) {
    db.insights = [];
  }
  return db;
}

export function writeDb(data: DatabaseSchema): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpPath = `${DB_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), "utf8");
  fs.renameSync(tmpPath, DB_PATH);
}

export function appendLog(entry: Omit<ActivityLog, "id" | "timestamp">): ActivityLog {
  const db = readDb();
  const log: ActivityLog = {
    id: `log_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    timestamp: new Date().toISOString(),
    ...entry,
  };
  db.logs = [log, ...db.logs].slice(0, 100);
  writeDb(db);
  return log;
}

export function updateSettings(partial: Partial<AppSettings>): AppSettings {
  const db = readDb();
  db.settings = { ...db.settings, ...partial };
  writeDb(db);
  return db.settings;
}

export function getRules(): AutomationRule[] {
  return readDb().rules;
}

export function saveRule(rule: AutomationRule): AutomationRule {
  const db = readDb();
  const idx = db.rules.findIndex((r) => r.id === rule.id);
  if (idx >= 0) {
    db.rules[idx] = rule;
  } else {
    db.rules.unshift(rule);
  }
  writeDb(db);
  return rule;
}

export function deleteRule(id: string): boolean {
  const db = readDb();
  const before = db.rules.length;
  db.rules = db.rules.filter((r) => r.id !== id);
  writeDb(db);
  return db.rules.length < before;
}

export function getPosts(): ScheduledPost[] {
  return readDb().posts;
}

export function savePost(post: ScheduledPost): ScheduledPost {
  const db = readDb();
  const idx = db.posts.findIndex((p) => p.id === post.id);
  if (idx >= 0) {
    db.posts[idx] = post;
  } else {
    db.posts.unshift(post);
  }
  writeDb(db);
  return post;
}

export function deletePost(id: string): boolean {
  const db = readDb();
  const before = db.posts.length;
  db.posts = db.posts.filter((p) => p.id !== id);
  writeDb(db);
  return db.posts.length < before;
}

export function updateAutopilot(partial: Partial<AutopilotConfig>): AutopilotConfig {
  const db = readDb();
  db.autopilot = { ...db.autopilot, ...partial };
  writeDb(db);
  return db.autopilot;
}

export function appendInsight(
  insight: Omit<OptimizationInsight, "id" | "timestamp">
): OptimizationInsight {
  const db = readDb();
  const item: OptimizationInsight = {
    id: `ins_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    timestamp: new Date().toISOString(),
    ...insight,
  };
  db.insights = [item, ...db.insights].slice(0, 30);
  writeDb(db);
  return item;
}
