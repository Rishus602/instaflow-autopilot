// 24/7 Cloud Auto-Publisher (runs on GitHub Actions even when the laptop is OFF).
// Reads scheduled_reels from Supabase, publishes any row with status='scheduled'
// and scheduled_for <= now using its public Supabase Storage URL + Meta Graph API v21.
// Never prints tokens or secrets!
import fs from "node:fs";
import path from "node:path";

if (fs.existsSync(".env.local")) {
  for (const line of fs.readFileSync(".env.local", "utf8").split(/\r?\n/)) {
    const idx = line.indexOf("=");
    if (idx > 0) {
      const k = line.slice(0, idx).trim();
      if (!process.env[k]) process.env[k] = line.slice(idx + 1).trim();
    }
  }
}

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const IG_USER_ID = process.env.IG_USER_ID;
const IG_TOKEN = process.env.INSTAGRAM_ACCESS_TOKEN;

if (!SUPABASE_URL || !SUPABASE_KEY || !IG_USER_ID || !IG_TOKEN) {
  throw new Error("Missing required environment variables (SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, IG_USER_ID, INSTAGRAM_ACCESS_TOKEN)");
}

const dryRun = process.argv.includes("--dry-run");
const supaHeaders = {
  Authorization: `Bearer ${SUPABASE_KEY}`,
  apikey: SUPABASE_KEY,
  "Content-Type": "application/json",
};

const qResp = await fetch(
  `${SUPABASE_URL}/rest/v1/scheduled_reels?status=eq.scheduled&select=id,media_url,caption,scheduled_for,ig_media_id&order=scheduled_for.asc`,
  { headers: supaHeaders }
);
if (!qResp.ok) throw new Error(`Supabase query failed (${qResp.status}): ${await qResp.text()}`);
const rows = await qResp.json();
const now = Date.now();
console.log(`CLOUD_CHECK ${new Date(now).toISOString()} scheduled_rows=${rows.length} dry_run=${dryRun}`);

const liveResp = await fetch(
  `https://graph.facebook.com/v21.0/${IG_USER_ID}/media?fields=id,caption&limit=25&access_token=${encodeURIComponent(IG_TOKEN)}`
);
const liveJson = await liveResp.json();
const liveCaptions = new Set(
  ((liveJson && liveJson.data) || []).map((m) => String(m.caption || "").trim().slice(0, 48)).filter(Boolean)
);

async function logActivity(type, message) {
  await fetch(`${SUPABASE_URL}/rest/v1/activity_logs`, {
    method: "POST",
    headers: { ...supaHeaders, Prefer: "return=minimal" },
    body: JSON.stringify({
      id: `cloud_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      type,
      username: "ashvow27",
      rule_name: "ASHVOW27 Cloud Publisher",
      message,
    }),
  });
}

for (const row of rows) {
  const dueMs = Date.parse(row.scheduled_for);
  if (Number.isNaN(dueMs)) {
    console.log(`SKIP ${row.id}: invalid scheduled_for=${row.scheduled_for}`);
    continue;
  }
  const minsLeft = Math.round((dueMs - now) / 60000);
  if (dueMs > now) {
    console.log(`WAIT ${row.id}: due=${row.scheduled_for} (${minsLeft}m left)`);
    continue;
  }
  if (row.ig_media_id) {
    console.log(`DUPLICATE_SKIP ${row.id}: already has ig_media_id=${row.ig_media_id}`);
    continue;
  }
  const sig = String(row.caption || "").trim().slice(0, 48);
  if (sig && liveCaptions.has(sig)) {
    console.log(`DUPLICATE_SKIP ${row.id}: matching caption already live on Instagram`);
    continue;
  }
  if (dryRun) {
    console.log(`DRY_RUN_WOULD_PUBLISH ${row.id} url=${row.media_url}`);
    continue;
  }

  console.log(`PUBLISHING ${row.id} from ${row.media_url}`);
  const cResp = await fetch(`https://graph.facebook.com/v21.0/${IG_USER_ID}/media`, {
    method: "POST",
    body: new URLSearchParams({
      media_type: "REELS",
      video_url: row.media_url,
      caption: row.caption || "",
      share_to_feed: "true",
      access_token: IG_TOKEN,
    }),
  });
  const cJson = await cResp.json();
  if (!cResp.ok || cJson.error || !cJson.id) {
    const errMsg = `Container create failed for ${row.id}: ${JSON.stringify(cJson.error || cJson)}`;
    console.error(errMsg);
    await logActivity("cloud_publish_error", errMsg);
    continue;
  }
  const containerId = cJson.id;
  console.log(`CONTAINER_CREATED ${row.id}: ${containerId}`);

  let ready = false;
  for (let i = 1; i <= 36; i++) {
    await new Promise((r) => setTimeout(r, 5000));
    const sResp = await fetch(
      `https://graph.facebook.com/v21.0/${containerId}?fields=status_code,status&access_token=${encodeURIComponent(IG_TOKEN)}`
    );
    const sJson = await sResp.json();
    console.log(`POLL ${row.id} #${i}: ${sJson.status_code || ""} ${sJson.status || ""}`);
    if (sJson.status_code === "FINISHED") {
      ready = true;
      break;
    }
    if (sJson.status_code === "ERROR" || sJson.status_code === "EXPIRED") {
      await logActivity("cloud_publish_error", `${row.id} container ${sJson.status_code}`);
      break;
    }
  }
  if (!ready) {
    console.error(`TIMEOUT ${row.id}: container not FINISHED`);
    continue;
  }

  const pResp = await fetch(`https://graph.facebook.com/v21.0/${IG_USER_ID}/media_publish`, {
    method: "POST",
    body: new URLSearchParams({ creation_id: containerId, access_token: IG_TOKEN }),
  });
  const pJson = await pResp.json();
  if (!pResp.ok || pJson.error || !pJson.id) {
    const errMsg = `media_publish failed for ${row.id}: ${JSON.stringify(pJson.error || pJson)}`;
    console.error(errMsg);
    await logActivity("cloud_publish_error", errMsg);
    continue;
  }
  const mediaId = String(pJson.id);
  const infoResp = await fetch(
    `https://graph.facebook.com/v21.0/${mediaId}?fields=id,permalink,timestamp&access_token=${encodeURIComponent(IG_TOKEN)}`
  );
  const info = await infoResp.json();
  const permalink = info?.permalink || null;
  console.log(`PUBLISHED_OK ${row.id}: media_id=${mediaId} permalink=${permalink}`);

  await fetch(`${SUPABASE_URL}/rest/v1/scheduled_reels?id=eq.${encodeURIComponent(row.id)}`, {
    method: "PATCH",
    headers: { ...supaHeaders, Prefer: "return=minimal" },
    body: JSON.stringify({
      status: "published",
      ig_media_id: mediaId,
      published_at: info?.timestamp || new Date().toISOString(),
      optimized_at: new Date().toISOString(),
    }),
  });
  await logActivity("cloud_reel_published", `${row.id} published from cloud as ${mediaId} (${permalink || "no permalink"})`);
}
console.log("CLOUD_PUBLISH_RUN_DONE");
