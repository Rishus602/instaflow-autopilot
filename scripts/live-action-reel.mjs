/**
 * Real Live-Action Multi-Clip 9:16 Reel Pipeline
 * - Fetches 3-4 REAL vertical HD MP4 video clips from Pexels (NO static photos / slideshows)
 * - Generates expressive human narration via ElevenLabs `eleven_multilingual_v2`
 * - Cuts clips into fast 3-5s cinematic beats matched to voice duration (1080x1920, 30fps, H.264 + AAC)
 * - Uploads final MP4 to Supabase Storage `reels` bucket & updates scheduled Reel via /api/posts
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const APP_URL = (process.env.APP_URL || "http://localhost:3000").replace(/\/+$/, "");
const SUPABASE_URL = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").replace(/\/+$/, "");
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
const PEXELS_API_KEY = process.env.PEXELS_API_KEY || "";
const PIXABAY_API_KEY = process.env.PIXABAY_API_KEY || "";
const ELEVENLABS_API_KEY = process.env.ELEVENLABS_API_KEY || "";
const ELEVENLABS_VOICE_ID =
  process.env.ELEVENLABS_VOICE_ID || "pNInz6obpgDQGcFmaJgB";

function getFfmpegBin() {
  const localStatic = path.join(
    process.cwd(),
    "node_modules",
    "ffmpeg-static",
    process.platform === "win32" ? "ffmpeg.exe" : "ffmpeg"
  );
  return fs.existsSync(localStatic) ? localStatic : "ffmpeg";
}

function escapeDrawtext(text) {
  return (text || "")
    .replace(/\\/g, "\\\\")
    .replace(/:/g, "\\:")
    .replace(/'/g, "\\'")
    .replace(/,/g, "\\,")
    .replace(/\n/g, " ")
    .slice(0, 68);
}

async function fetchPixabayLiveClips(query, outDir, count = 4) {
  const url = `https://pixabay.com/api/videos/?key=${encodeURIComponent(
    PIXABAY_API_KEY
  )}&q=${encodeURIComponent(query)}&per_page=${Math.max(count * 3, 12)}&safesearch=true`;

  const res = await fetch(url);
  if (!res.ok) throw new Error(`Pixabay API error (${res.status}): ${await res.text()}`);
  const data = await res.json();

  const clips = [];
  for (const hit of data.hits || []) {
    if (clips.length >= count) break;
    const mp4Url = hit.videos?.medium?.url || hit.videos?.large?.url || hit.videos?.small?.url;
    if (!mp4Url) continue;

    const clipRes = await fetch(mp4Url);
    if (!clipRes.ok) continue;
    const filePath = path.join(outDir, `clip_${clips.length + 1}.mp4`);
    fs.writeFileSync(filePath, Buffer.from(await clipRes.arrayBuffer()));
    clips.push(filePath);
  }

  if (clips.length === 0) {
    throw new Error(`No live-action clips found on Pixabay for "${query}"`);
  }
  return clips;
}

async function fetchLiveClips(query, outDir, count = 4) {
  if (PIXABAY_API_KEY) {
    return fetchPixabayLiveClips(query, outDir, count);
  }
  if (PEXELS_API_KEY) {
    return fetchPexelsLiveClips(query, outDir, count);
  }
  throw new Error("Missing PIXABAY_API_KEY (free at https://pixabay.com/api/docs/)");
}

async function fetchPexelsLiveClips(query, outDir, count = 4) {
  if (!PEXELS_API_KEY) {
    throw new Error("Missing PEXELS_API_KEY (get free key at https://www.pexels.com/api/)");
  }
  const url = `https://api.pexels.com/videos/search?query=${encodeURIComponent(
    query
  )}&orientation=portrait&size=medium&per_page=${Math.max(count * 2, 8)}`;

  const res = await fetch(url, { headers: { Authorization: PEXELS_API_KEY } });
  if (!res.ok) throw new Error(`Pexels API error (${res.status}): ${await res.text()}`);
  const data = await res.json();

  const clips = [];
  for (const video of data.videos || []) {
    if (clips.length >= count) break;
    const mp4 = (video.video_files || []).find(
      (f) => f.file_type === "video/mp4" && f.height >= f.width && f.width >= 540
    );
    if (!mp4?.link) continue;

    const clipRes = await fetch(mp4.link);
    if (!clipRes.ok) continue;
    const filePath = path.join(outDir, `clip_${clips.length + 1}.mp4`);
    fs.writeFileSync(filePath, Buffer.from(await clipRes.arrayBuffer()));
    clips.push(filePath);
  }

  if (clips.length === 0) {
    throw new Error(`No vertical 9:16 live-action clips found on Pexels for "${query}"`);
  }
  return clips;
}

async function generateHumanVoice(text, outMp3) {
  if (!ELEVENLABS_API_KEY) {
    throw new Error("Missing ELEVENLABS_API_KEY (get free tier at https://elevenlabs.io/)");
  }
  const res = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(ELEVENLABS_VOICE_ID)}`,
    {
      method: "POST",
      headers: {
        "xi-api-key": ELEVENLABS_API_KEY,
        "Content-Type": "application/json",
        Accept: "audio/mpeg",
      },
      body: JSON.stringify({
        text,
        model_id: "eleven_multilingual_v2",
        voice_settings: {
          stability: 0.45,
          similarity_boost: 0.8,
          style: 0.35,
          use_speaker_boost: true,
        },
      }),
    }
  );
  if (!res.ok) {
    throw new Error(`ElevenLabs TTS failed (${res.status}): ${await res.text()}`);
  }
  fs.writeFileSync(outMp3, Buffer.from(await res.arrayBuffer()));
  return outMp3;
}

function probeDuration(ffmpegBin, filePath, fallback = 18) {
  try {
    execFileSync(ffmpegBin, ["-i", filePath], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    });
  } catch (err) {
    const stderr = String(err.stderr || "");
    const m = stderr.match(/Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)/);
    if (m) return Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]);
  }
  return fallback;
}

function assembleLiveActionReel(ffmpegBin, clips, voiceMp3, hookText, outMp4) {
  const totalDur = Math.max(8, probeDuration(ffmpegBin, voiceMp3, 18) + 0.6);
  const segDur = Number((totalDur / clips.length).toFixed(2));
  const tmpDir = path.dirname(outMp4);
  const segFiles = [];

  for (let i = 0; i < clips.length; i++) {
    const segOut = path.join(tmpDir, `seg_${i + 1}.mp4`);
    const label = i === 0 ? escapeDrawtext(hookText) : "";
    const draw = label
      ? `,drawtext=text='${label}':fontcolor=#facc15:fontsize=56:x=(w-text_w)/2:y=h*0.72:box=1:boxcolor=black@0.65:boxborderw=22`
      : "";

    execFileSync(
      ffmpegBin,
      [
        "-nostdin",
        "-y",
        "-stream_loop",
        "-1",
        "-i",
        clips[i],
        "-t",
        String(segDur),
        "-vf",
        `scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30,eq=contrast=1.08:brightness=-0.06${draw}`,
        "-an",
        "-c:v",
        "libx264",
        "-preset",
        "veryfast",
        "-pix_fmt",
        "yuv420p",
        segOut,
      ],
      { stdio: "ignore" }
    );
    segFiles.push(segOut);
  }

  const listPath = path.join(tmpDir, "clips.txt");
  fs.writeFileSync(
    listPath,
    segFiles.map((f) => `file '${f.replace(/\\/g, "/")}'`).join("\n") + "\n",
    "utf8"
  );

  execFileSync(
    ffmpegBin,
    [
      "-nostdin",
      "-y",
      "-f",
      "concat",
      "-safe",
      "0",
      "-i",
      listPath,
      "-i",
      voiceMp3,
      "-map",
      "0:v",
      "-map",
      "1:a",
      "-c:v",
      "copy",
      "-c:a",
      "aac",
      "-b:a",
      "192k",
      "-ar",
      "48000",
      "-shortest",
      "-movflags",
      "+faststart",
      outMp4,
    ],
    { stdio: "ignore" }
  );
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
  if ((!PIXABAY_API_KEY && !PEXELS_API_KEY) || !ELEVENLABS_API_KEY) {
    console.log(
      "[LiveActionReel] Skipping: add PIXABAY_API_KEY (or PEXELS_API_KEY) and ELEVENLABS_API_KEY secrets to enable live-action multi-clip Reels with human voice."
    );
    return;
  }

  const ffmpegBin = getFfmpegBin();
  const res = await fetch(`${APP_URL}/api/posts`);
  if (!res.ok) throw new Error(`Failed to fetch posts (${res.status})`);
  const { posts } = await res.json();

  const pending = (posts || [])
    .filter(
      (p) =>
        p.status === "scheduled" &&
        p.mediaType === "REELS" &&
        String(p.mediaUrl).includes("/reels/pending-")
    )
    .slice(0, 2);

  console.log(`[LiveActionReel] Pending Reels to render: ${pending.length}`);
  if (pending.length === 0) return;

  const tmpRoot = path.join(process.cwd(), ".tmp-live-reels");
  fs.mkdirSync(tmpRoot, { recursive: true });

  for (const post of pending) {
    const workDir = path.join(tmpRoot, post.id);
    fs.mkdirSync(workDir, { recursive: true });

    const query = post.videoSearchQuery || post.theme || "person walking city night";
    const narration = post.caption || post.hook || "";
    const clips = await fetchLiveClips(query, workDir, 4);
    const voiceMp3 = await generateHumanVoice(
      narration,
      path.join(workDir, "voice.mp3")
    );
    const outMp4 = path.join(workDir, `${post.id}.mp4`);

    assembleLiveActionReel(
      ffmpegBin,
      clips,
      voiceMp3,
      post.hook || narration.split("\n")[0],
      outMp4
    );

    const publicUrl = await uploadToSupabase(outMp4, `${post.id}.mp4`);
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
      console.log(`[LiveActionReel] ✅ Live-action Reel ready: ${publicUrl}`);
    }
  }
}

main().catch((err) => {
  console.error("[LiveActionReel] Error:", err.message || err);
  process.exit(1);
});
