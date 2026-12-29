/**
 * 24/7 Free 9:16 Motion Reel Renderer (runs in GitHub Actions with FFmpeg).
 * - Finds scheduled REELS with pending MP4 URLs
 * - Renders a real 1080x1920 30fps motion MP4 (Pexels B-roll + animated hook text + progress bar,
 *   or smooth animated motion gradient + kinetic text + synth audio when no Pexels key is set)
 * - Uploads MP4 to Supabase Storage `reels` bucket
 * - Updates the post's `mediaUrl` via /api/posts
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const APP_URL = (process.env.APP_URL || "http://localhost:3000").replace(/\/+$/, "");
const SUPABASE_URL = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").replace(/\/+$/, "");
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
const PEXELS_API_KEY = process.env.PEXELS_API_KEY || "";

function escapeDrawtext(text) {
  return (text || "")
    .replace(/\\/g, "\\\\")
    .replace(/:/g, "\\:")
    .replace(/'/g, "\\'")
    .replace(/\n/g, " ")
    .slice(0, 72);
}

async function fetchPexelsVideo(query, outPath) {
  if (!PEXELS_API_KEY) return false;
  try {
    const res = await fetch(
      `https://api.pexels.com/videos/search?query=${encodeURIComponent(
        query
      )}&orientation=portrait&size=medium&per_page=3`,
      { headers: { Authorization: PEXELS_API_KEY } }
    );
    if (!res.ok) return false;
    const data = await res.json();
    for (const v of data.videos || []) {
      const mp4 = (v.video_files || []).find(
        (f) => f.file_type === "video/mp4" && f.height >= f.width
      );
      if (mp4?.link) {
        const videoRes = await fetch(mp4.link);
        if (!videoRes.ok) continue;
        const buf = Buffer.from(await videoRes.arrayBuffer());
        fs.writeFileSync(outPath, buf);
        return true;
      }
    }
  } catch {
    return false;
  }
  return false;
}

function renderMotionMp4(post, outputMp4, brollPath) {
  const hookText = escapeDrawtext(post.hook || post.caption.split("\n")[0]);
  const ctaText = escapeDrawtext("SACCHAI YA MYSTERY? Comment karo!");
  const duration = 14;

  // 3 AM FILES Dark Noir aesthetic: pitch black + cold mist/blue-amber drift + yellow/white kinetic hook
  const filterComplex = brollPath
    ? `[0:v]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,eq=brightness=-0.24:contrast=1.18:saturation=0.72,drawbox=x=0:y=0:w='iw*(t/${duration})':h=12:color=#facc15@0.95:t=fill,drawtext=text='3 AM FILES':fontcolor=#94a3b8:fontsize=30:x=(w-text_w)/2:y=120,drawtext=text='${hookText}':fontcolor=#facc15:fontsize=58:x=(w-text_w)/2:y='h*0.36+12*sin(t*1.8)':box=1:boxcolor=black@0.72:boxborderw=26,drawtext=text='${ctaText}':fontcolor=white:fontsize=38:x=(w-text_w)/2:y=h*0.78:box=1:boxcolor=#7f1d1d@0.82:boxborderw=18[v]`
    : `color=c=#07070a:s=1080x1920:d=${duration}:r=30,geq=r='8+16*sin(2*PI*(X/1080+T*0.14))':g='10+20*cos(2*PI*(Y/1920+T*0.12))':b='20+38*sin(2*PI*(X/1080-Y/1920+T*0.16))',drawbox=x=0:y=0:w='iw*(t/${duration})':h=12:color=#facc15@0.95:t=fill,drawtext=text='3 AM FILES':fontcolor=#94a3b8:fontsize=30:x=(w-text_w)/2:y=120,drawtext=text='${hookText}':fontcolor=#facc15:fontsize=58:x=(w-text_w)/2:y='h*0.36+12*sin(t*1.8)':box=1:boxcolor=black@0.65:boxborderw=26,drawtext=text='${ctaText}':fontcolor=white:fontsize=38:x=(w-text_w)/2:y=h*0.78:box=1:boxcolor=#7f1d1d@0.82:boxborderw=18[v]`;

  const args = brollPath
    ? [
        "-y",
        "-stream_loop",
        "-1",
        "-i",
        brollPath,
        "-f",
        "lavfi",
        "-i",
        `sine=frequency=110:duration=${duration}`,
        "-filter_complex",
        filterComplex,
        "-map",
        "[v]",
        "-map",
        "1:a",
        "-t",
        String(duration),
        "-c:v",
        "libx264",
        "-pix_fmt",
        "yuv420p",
        "-c:a",
        "aac",
        "-b:a",
        "128k",
        "-movflags",
        "+faststart",
        outputMp4,
      ]
    : [
        "-y",
        "-f",
        "lavfi",
        "-i",
        `sine=frequency=110:duration=${duration}`,
        "-filter_complex",
        filterComplex,
        "-map",
        "[v]",
        "-map",
        "0:a",
        "-t",
        String(duration),
        "-c:v",
        "libx264",
        "-pix_fmt",
        "yuv420p",
        "-c:a",
        "aac",
        "-b:a",
        "128k",
        "-movflags",
        "+faststart",
        outputMp4,
      ];

  execFileSync("ffmpeg", args, { stdio: "inherit" });
}

async function uploadToSupabase(filePath, fileName) {
  if (!SUPABASE_URL || !SUPABASE_KEY) return null;
  const buf = fs.readFileSync(filePath);
  const res = await fetch(`${SUPABASE_URL}/storage/v1/object/reels/${fileName}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${SUPABASE_KEY}`,
      "Content-Type": "video/mp4",
      "x-upsert": "true",
    },
    body: buf,
  });
  if (!res.ok) {
    throw new Error(`Supabase upload failed (${res.status}): ${await res.text()}`);
  }
  return `${SUPABASE_URL}/storage/v1/object/public/reels/${fileName}`;
}

async function main() {
  const res = await fetch(`${APP_URL}/api/posts`);
  if (!res.ok) {
    throw new Error(`Failed to fetch posts from ${APP_URL}/api/posts`);
  }
  const { posts } = await res.json();
  const pending = (posts || [])
    .filter(
      (p) =>
        p.status === "scheduled" &&
        p.mediaType === "REELS" &&
        String(p.mediaUrl).includes("/reels/pending-")
    )
    .slice(0, 3);

  console.log(`[ReelRenderer] Found ${pending.length} pending Reel(s) to render.`);
  if (pending.length === 0) return;

  const tmpDir = path.join(process.cwd(), ".tmp-reels");
  fs.mkdirSync(tmpDir, { recursive: true });

  for (const post of pending) {
    const brollPath = path.join(tmpDir, `${post.id}_broll.mp4`);
    const outPath = path.join(tmpDir, `${post.id}.mp4`);
    const hasBroll = await fetchPexelsVideo(
      post.videoSearchQuery || post.theme || "technology workspace",
      brollPath
    );

    renderMotionMp4(post, outPath, hasBroll ? brollPath : null);
    const publicUrl = await uploadToSupabase(outPath, `${post.id}.mp4`);

    if (publicUrl) {
      await fetch(`${APP_URL}/api/posts`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: post.id,
          action: "update_media_url",
          mediaUrl: publicUrl,
        }),
      });
      console.log(`[ReelRenderer] Rendered & uploaded ${post.id} -> ${publicUrl}`);
    }
  }
}

main().catch((err) => {
  console.error("[ReelRenderer] Error:", err);
  process.exit(1);
});
