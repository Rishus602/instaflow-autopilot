// Official One-Command Instagram Reel Publisher (Supabase Storage + Meta Graph API)
// Reads secrets ONLY from git-ignored .env.local (never prints token values!).
// Usage: node publish_ig_reel.mjs <mp4_path> "<caption>"
import fs from "fs";
import path from "path";

const ENV_PATH = path.resolve(".env.local");
if (!fs.existsSync(ENV_PATH)) {
  throw new Error(".env.local not found");
}
const env = {};
for (const line of fs.readFileSync(ENV_PATH, "utf8").split(/\r?\n/)) {
  const idx = line.indexOf("=");
  if (idx > 0) env[line.slice(0, idx).trim()] = line.slice(idx + 1).trim();
}
const SUPABASE_URL = env.SUPABASE_URL;
const SUPABASE_KEY = env.SUPABASE_SERVICE_ROLE_KEY;
const IG_USER_ID = env.IG_USER_ID;
const IG_TOKEN = env.INSTAGRAM_ACCESS_TOKEN;
const BUCKET = "ig-reels";

if (!SUPABASE_URL || !SUPABASE_KEY || !IG_USER_ID || !IG_TOKEN) {
  throw new Error("Missing one of SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, IG_USER_ID, INSTAGRAM_ACCESS_TOKEN in .env.local");
}

const mp4Path = process.argv[2];
const caption = process.argv[3] || "";
if (!mp4Path || !fs.existsSync(mp4Path)) {
  throw new Error(`MP4 not found: ${mp4Path}`);
}

const fileName = `${Date.now()}_${path.basename(mp4Path)}`;
const fileBuf = fs.readFileSync(mp4Path);

// 1. Ensure public bucket `ig-reels` exists in Supabase Storage
const bResp = await fetch(`${SUPABASE_URL}/storage/v1/bucket`, {
  method: "POST",
  headers: {
    Authorization: `Bearer ${SUPABASE_KEY}`,
    apikey: SUPABASE_KEY,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({ id: BUCKET, name: BUCKET, public: true }),
});
if (!bResp.ok && bResp.status !== 409) {
  const txt = await bResp.text();
  if (!txt.toLowerCase().includes("already exists")) {
    throw new Error(`Bucket create failed (${bResp.status}): ${txt}`);
  }
}
console.log("BUCKET_READY:", BUCKET);

// 2. Upload MP4 to Supabase Storage
const upResp = await fetch(`${SUPABASE_URL}/storage/v1/object/${BUCKET}/${fileName}`, {
  method: "POST",
  headers: {
    Authorization: `Bearer ${SUPABASE_KEY}`,
    apikey: SUPABASE_KEY,
    "Content-Type": "video/mp4",
    "x-upsert": "true",
  },
  body: fileBuf,
});
if (!upResp.ok) {
  throw new Error(`Upload failed (${upResp.status}): ${await upResp.text()}`);
}
const publicUrl = `${SUPABASE_URL}/storage/v1/object/public/${BUCKET}/${fileName}`;
console.log("PUBLIC_URL_READY:", publicUrl);

// 3. Create Meta Instagram Reels media container
const createUrl = `https://graph.facebook.com/v21.0/${IG_USER_ID}/media`;
const cParams = new URLSearchParams({
  media_type: "REELS",
  video_url: publicUrl,
  caption,
  share_to_feed: "true",
  access_token: IG_TOKEN,
});
const cResp = await fetch(createUrl, { method: "POST", body: cParams });
const cJson = await cResp.json();
if (!cResp.ok || cJson.error) {
  throw new Error(`IG container create failed: ${JSON.stringify(cJson.error || cJson)}`);
}
const containerId = cJson.id;
console.log("CONTAINER_CREATED:", containerId);

// 4. Poll container status until FINISHED (max ~3 min)
for (let i = 1; i <= 36; i++) {
  await new Promise((r) => setTimeout(r, 5000));
  const sUrl = `https://graph.facebook.com/v21.0/${containerId}?fields=status_code,status&access_token=${encodeURIComponent(IG_TOKEN)}`;
  const sResp = await fetch(sUrl);
  const sJson = await sResp.json();
  console.log(`POLL ${i}:`, sJson.status_code, sJson.status || "");
  if (sJson.status_code === "FINISHED") break;
  if (sJson.status_code === "ERROR" || sJson.status_code === "EXPIRED") {
    throw new Error(`IG container failed: ${JSON.stringify(sJson)}`);
  }
}

// 5. Publish Reel live!
const pUrl = `https://graph.facebook.com/v21.0/${IG_USER_ID}/media_publish`;
const pParams = new URLSearchParams({
  creation_id: containerId,
  access_token: IG_TOKEN,
});
const pResp = await fetch(pUrl, { method: "POST", body: pParams });
const pJson = await pResp.json();
if (!pResp.ok || pJson.error) {
  throw new Error(`IG publish failed: ${JSON.stringify(pJson.error || pJson)}`);
}
console.log("PUBLISHED_MEDIA_ID:", pJson.id);
