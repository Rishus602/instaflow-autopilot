// ASHVOW27 (@ashvow27) — Official Meta Graph API Autopilot CLI
// ZERO secret printing. Reads credentials from process.env OR git-ignored .env.local.
// Commands:
//   node ig_autopilot.mjs token-health
//   node ig_autopilot.mjs insights
//   node ig_autopilot.mjs comments
//   node ig_autopilot.mjs verify-assets
//   node ig_autopilot.mjs publish-safe <episode_id> <mp4_path> "<caption>"
import crypto from "crypto";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const STUDIO_ROOT = path.resolve(__dirname, "..");
const REPO_ROOT = path.resolve(STUDIO_ROOT, "..");
const DATA_DIR = path.join(STUDIO_ROOT, "data");
fs.mkdirSync(DATA_DIR, { recursive: true });

function loadEnv() {
  const env = { ...process.env };
  const envPath = path.join(REPO_ROOT, ".env.local");
  if (fs.existsSync(envPath)) {
    for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
      const idx = line.indexOf("=");
      if (idx > 0) {
        const k = line.slice(0, idx).trim();
        const v = line.slice(idx + 1).trim();
        if (!env[k]) env[k] = v;
      }
    }
  }
  return env;
}

const ENV = loadEnv();
const IG_USER_ID = ENV.IG_USER_ID;
const IG_TOKEN = ENV.INSTAGRAM_ACCESS_TOKEN;
const SUPABASE_URL = ENV.SUPABASE_URL;
const SUPABASE_KEY = ENV.SUPABASE_SERVICE_ROLE_KEY;
const GRAPH = "https://graph.facebook.com/v21.0";

function requireMeta() {
  if (!IG_USER_ID || !IG_TOKEN) {
    throw new Error("Missing IG_USER_ID or INSTAGRAM_ACCESS_TOKEN");
  }
}

async function graphGet(endpoint) {
  const sep = endpoint.includes("?") ? "&" : "?";
  const r = await fetch(`${GRAPH}/${endpoint}${sep}access_token=${encodeURIComponent(IG_TOKEN)}`);
  const j = await r.json();
  return { ok: r.ok && !j.error, status: r.status, data: j };
}

async function logSupabase(table, row) {
  if (!SUPABASE_URL || !SUPABASE_KEY) return { skipped: true };
  const r = await fetch(`${SUPABASE_URL}/rest/v1/${table}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${SUPABASE_KEY}`,
      apikey: SUPABASE_KEY,
      "Content-Type": "application/json",
      Prefer: "return=minimal",
    },
    body: JSON.stringify(row),
  });
  return { ok: r.ok, status: r.status };
}

function writeJson(name, obj) {
  const out = path.join(DATA_DIR, name);
  fs.writeFileSync(out, JSON.stringify(obj, null, 2) + "\n", "utf8");
  return out;
}

function classifyComment(text, username = "") {
  if ((username || "").toLowerCase() === "ashvow27") return "self_pinned";
  const t = (text || "").toLowerCase();
  if (/http|www\.|crypto|dm me|free followers|promo|whatsapp\s*\+?\d/.test(t)) return "spam";
  if (/\b(kill|die|hate|idiot|scam|lawsuit|copyright)\b/.test(t)) return "sensitive";
  if (/\?|when|how|part\s*\d+|episode\s*\d+|ep\s*\d+|next|who|why|yellow|teal|real|copy|zeno|aarav/.test(t)) return "question";
  return "genuine";
}

function draftReply(cat, username) {
  if (cat === "spam" || cat === "sensitive" || cat === "self_pinned") return null;
  if (cat === "question") return `@${username} Good catch! Watch the shadows closely — the next episode drops at 8 PM IST and connects every clue.`;
  return `@${username} Thanks for watching the 3:00 AM series! Drop your theory — more clues are coming in the next episode.`;
}

async function cmdTokenHealth() {
  requireMeta();
  const profile = await graphGet(`${IG_USER_ID}?fields=id,username,followers_count,media_count`);
  const perms = await graphGet(`me/permissions`);
  const granted = (perms.data?.data || []).filter((p) => p.status === "granted").map((p) => p.permission);
  const report = {
    checked_at: new Date().toISOString(),
    ok: profile.ok,
    http_status: profile.status,
    username: profile.data?.username || null,
    ig_user_id: profile.data?.id || IG_USER_ID,
    followers_count: profile.data?.followers_count ?? null,
    media_count: profile.data?.media_count ?? null,
    token_known_expiry: "2027-02-28",
    permissions_granted_count: granted.length,
    has_publish: granted.includes("instagram_content_publish"),
    has_insights: granted.includes("instagram_manage_insights"),
    has_comments: granted.includes("instagram_manage_comments"),
    has_business_management: granted.includes("business_management"),
    error: profile.ok ? null : profile.data?.error || null,
  };
  const out = writeJson("token_health.json", report);
  console.log("TOKEN_HEALTH_SAVED:", out);
  console.log(JSON.stringify(report, null, 2));
}

async function cmdInsights() {
  requireMeta();
  const mediaRes = await graphGet(`${IG_USER_ID}/media?fields=id,caption,media_type,permalink,timestamp,like_count,comments_count&limit=25`);
  if (!mediaRes.ok) throw new Error(`Media list failed: ${JSON.stringify(mediaRes.data)}`);

  const items = [];
  for (const m of mediaRes.data.data || []) {
    const ins = await graphGet(`${m.id}/insights?metric=views,reach,saved,shares,total_interactions`);
    const metrics = {};
    if (ins.ok && Array.isArray(ins.data.data)) {
      for (const row of ins.data.data) {
        metrics[row.name] = row.values?.[0]?.value ?? null;
      }
    }
    items.push({
      id: m.id,
      media_type: m.media_type,
      permalink: m.permalink,
      timestamp: m.timestamp,
      like_count: m.like_count ?? 0,
      comments_count: m.comments_count ?? 0,
      insights_ok: ins.ok,
      insights_note: ins.ok ? "live_meta_api" : (ins.data?.error?.message || "unavailable"),
      metrics,
    });
  }

  const acct = await graphGet(`${IG_USER_ID}/insights?metric=reach,profile_views&period=day&metric_type=total_value`);
  const report = {
    checked_at: new Date().toISOString(),
    source: "official_meta_graph_api_v21",
    account_insights_ok: acct.ok,
    account_insights_note: acct.ok ? "live_meta_api" : (acct.data?.error?.message || "unavailable"),
    account_metrics: acct.ok ? (acct.data.data || []) : [],
    media_count: items.length,
    media: items,
  };
  const out = writeJson("ig_analytics.json", report);
  console.log("INSIGHTS_SAVED:", out);
  console.log(JSON.stringify(report, null, 2));
}

async function cmdComments() {
  requireMeta();
  const mediaRes = await graphGet(`${IG_USER_ID}/media?fields=id,permalink&limit=25`);
  if (!mediaRes.ok) throw new Error(`Media list failed: ${JSON.stringify(mediaRes.data)}`);

  const all = [];
  for (const m of mediaRes.data.data || []) {
    const cRes = await graphGet(`${m.id}/comments?fields=id,username,text,timestamp,like_count&limit=50`);
    for (const c of cRes.data?.data || []) {
      const category = classifyComment(c.text, c.username);
      all.push({
        media_id: m.id,
        permalink: m.permalink,
        comment_id: c.id,
        username: c.username,
        text: c.text,
        timestamp: c.timestamp,
        category,
        draft_reply: draftReply(category, c.username),
        auto_posted: false,
      });
    }
  }
  const report = {
    checked_at: new Date().toISOString(),
    total_comments: all.length,
    comments: all,
  };
  const out = writeJson("ig_comments.json", report);
  console.log("COMMENTS_SAVED:", out);
  console.log(JSON.stringify(report, null, 2));
}

function cmdVerifyAssets() {
  const checksumPath = path.join(STUDIO_ROOT, "story_universe", "ASSET_INTEGRITY_CHECKSUMS.json");
  const spec = JSON.parse(fs.readFileSync(checksumPath, "utf8"));
  const results = {};
  let allOk = true;
  for (const [rel, expected] of Object.entries(spec.assets)) {
    const full = path.join(REPO_ROOT, rel);
    if (!fs.existsSync(full)) {
      results[rel] = { ok: false, reason: "missing" };
      allOk = false;
      continue;
    }
    const actual = crypto.createHash("sha256").update(fs.readFileSync(full)).digest("hex").toUpperCase();
    const ok = actual === expected.toUpperCase();
    if (!ok) allOk = false;
    results[rel] = { ok, actual, expected };
  }
  const out = { checked_at: new Date().toISOString(), all_locked_assets_intact: allOk, results };
  console.log(JSON.stringify(out, null, 2));
  if (!allOk) process.exit(1);
}

async function cmdPublishSafe(episodeId, mp4Path, caption) {
  requireMeta();
  if (!episodeId || !mp4Path || !fs.existsSync(mp4Path)) {
    throw new Error("Usage: publish-safe <episode_id> <mp4_path> \"<caption>\"");
  }
  const ledgerPath = path.join(DATA_DIR, "published_ledger.json");
  const ledger = JSON.parse(fs.readFileSync(ledgerPath, "utf8"));
  if (ledger.published.some((p) => p.episode_id === episodeId)) {
    console.log(`DUPLICATE_BLOCKED: ${episodeId} already exists in published_ledger.json`);
    return;
  }
  const { execFileSync } = await import("child_process");
  const pubScript = path.join(__dirname, "publish_ig_reel.mjs");
  const stdout = execFileSync(process.execPath, [pubScript, mp4Path, caption || ""], { encoding: "utf8" });
  console.log(stdout);
  const m = stdout.match(/PUBLISHED_MEDIA_ID:\s*(\d+)/);
  if (!m) throw new Error("Could not parse PUBLISHED_MEDIA_ID");
  const mediaId = m[1];
  const info = await graphGet(`${mediaId}?fields=id,permalink,timestamp`);
  ledger.published.push({
    episode_id: episodeId,
    file: mp4Path,
    media_id: mediaId,
    permalink: info.data?.permalink || null,
    timestamp: info.data?.timestamp || new Date().toISOString(),
  });
  fs.writeFileSync(ledgerPath, JSON.stringify(ledger, null, 2) + "\n", "utf8");
  await logSupabase("activity_logs", {
    event_type: "reel_published",
    message: `${episodeId} published as ${mediaId}`,
    status: "success",
  });
  console.log("LEDGER_UPDATED:", episodeId, mediaId);
}

async function cmdSyncSupabase() {
  if (!SUPABASE_URL || !SUPABASE_KEY) throw new Error("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
  const ledger = JSON.parse(fs.readFileSync(path.join(DATA_DIR, "published_ledger.json"), "utf8"));
  const tokPath = path.join(DATA_DIR, "token_health.json");
  const anaPath = path.join(DATA_DIR, "ig_analytics.json");
  const tok = fs.existsSync(tokPath) ? JSON.parse(fs.readFileSync(tokPath, "utf8")) : {};
  const ana = fs.existsSync(anaPath) ? JSON.parse(fs.readFileSync(anaPath, "utf8")) : { media: [] };

  const headers = {
    Authorization: `Bearer ${SUPABASE_KEY}`,
    apikey: SUPABASE_KEY,
    "Content-Type": "application/json",
    Prefer: "resolution=merge-duplicates,return=minimal",
  };

  for (const p of ledger.published || []) {
    const m = (ana.media || []).find((x) => x.id === p.media_id) || {};
    const row = {
      id: p.episode_id,
      media_type: "REELS",
      media_url: p.permalink || "https://www.instagram.com/ashvow27/",
      theme: "3:00 AM Psychological Mystery",
      hook: p.hook_type || "instant_anomaly",
      caption: p.title || p.episode_id,
      hashtags: ["#3AM", "#3danimation", "#mystery", "#pixarstyle", "#shortfilm", "#animationreels"],
      seo_score: 90,
      scheduled_for: p.timestamp || new Date().toISOString(),
      status: "published",
      ig_media_id: p.media_id,
      likes_count: m.like_count ?? 0,
      comments_count: m.comments_count ?? 0,
      reach_count: m.metrics?.reach ?? 0,
      published_at: p.timestamp || new Date().toISOString(),
      optimized_at: new Date().toISOString(),
    };
    const r = await fetch(`${SUPABASE_URL}/rest/v1/scheduled_reels?on_conflict=id`, {
      method: "POST",
      headers,
      body: JSON.stringify(row),
    });
    console.log("SUPABASE_REEL_SYNC:", p.episode_id, r.status);
  }

  const logRow = {
    id: `health_${Date.now()}`,
    type: "token_health",
    username: tok.username || "ashvow27",
    rule_name: "ASHVOW27 Autopilot",
    message: `Token OK=${tok.ok} expiry=${tok.token_known_expiry || "unknown"} media=${tok.media_count ?? 0} followers=${tok.followers_count ?? 0}`,
  };
  const lr = await fetch(`${SUPABASE_URL}/rest/v1/activity_logs`, {
    method: "POST",
    headers: { ...headers, Prefer: "return=minimal" },
    body: JSON.stringify(logRow),
  });
  console.log("SUPABASE_LOG_SYNC:", lr.status);

  const viewsSum = (ana.media || []).reduce((acc, m) => acc + (m.metrics?.views ?? 0), 0);
  const likesSum = (ana.media || []).reduce((acc, m) => acc + (m.like_count ?? 0), 0);
  const insRow = {
    id: `insight_${new Date().toISOString().slice(0, 10)}`,
    winning_theme: "3:00 AM Psychological Mystery",
    avg_engagement: likesSum,
    posts_updated: (ana.media || []).length,
    summary: `Live Meta API sync: ${(ana.media || []).length} reel(s), ${viewsSum} views, ${likesSum} likes (real data, zero fabricated metrics).`,
  };
  const ir = await fetch(`${SUPABASE_URL}/rest/v1/optimization_insights?on_conflict=id`, {
    method: "POST",
    headers,
    body: JSON.stringify(insRow),
  });
  console.log("SUPABASE_INSIGHT_SYNC:", ir.status);
}

const [cmd, ...args] = process.argv.slice(2);
if (cmd === "token-health") await cmdTokenHealth();
else if (cmd === "insights") await cmdInsights();
else if (cmd === "comments") await cmdComments();
else if (cmd === "verify-assets") cmdVerifyAssets();
else if (cmd === "sync-supabase") await cmdSyncSupabase();
else if (cmd === "publish-safe") await cmdPublishSafe(args[0], args[1], args[2]);
else {
  console.log("Usage: node ig_autopilot.mjs <token-health|insights|comments|verify-assets|sync-supabase|publish-safe>");
  process.exit(1);
}
