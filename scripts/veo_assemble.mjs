/**
 * Path A Auto-Editor: Google Veo / Flow Clips -> Ready-to-Post Instagram Reel
 * Features:
 * - Uses REAL Veo action clips (`clip_1.mp4`, `clip_2.mp4`, ...) from an inbox folder
 * - Synthesizes matched ElevenLabs dialogue (`eleven_turbo_v2_5`)
 * - Uses **100% VERBATIM** spoken words (never shortened!) with ElevenLabs Forced Alignment
 *   for exact word-by-word `.ass` captions (with safe proportional fallback if alignment is unavailable)
 * - Outputs `veo_output/<episodeId>.mp4` (1080x1920, 30fps, H.264 + AAC 192kbps)
 * - Optional `--upload` flag uploads directly to Supabase Storage `reels` bucket
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const ELEVENLABS_KEY = process.env.ELEVENLABS_API_KEY || "";
const SUPABASE_URL = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").replace(/\/+$/, "");
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || "";

const VOICES = {
  rohan: "TX3LPaxmHKxFdv7VOQHJ", // Liam (young, charismatic, energetic)
  kai: "SAz9YHcvj6GT2YYXdXww",   // River (calm, witty AI companion)
};

function getFfmpegBin() {
  const local = path.join(
    process.cwd(),
    "node_modules",
    "ffmpeg-static",
    process.platform === "win32" ? "ffmpeg.exe" : "ffmpeg"
  );
  return fs.existsSync(local) ? local : "ffmpeg";
}

function probeDuration(ffmpegBin, filePath, fallback = 2.5) {
  try {
    execFileSync(ffmpegBin, ["-i", filePath], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    });
  } catch (err) {
    const m = String(err.stderr || "").match(/Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)/);
    if (m) return Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]);
  }
  return fallback;
}

async function synthLine(line, outMp3) {
  const voiceId = VOICES[line.speaker] || VOICES.rohan;
  const res = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}`,
    {
      method: "POST",
      headers: {
        "xi-api-key": ELEVENLABS_KEY,
        "Content-Type": "application/json",
        Accept: "audio/mpeg",
      },
      body: JSON.stringify({
        text: line.text,
        model_id: "eleven_turbo_v2_5",
        voice_settings:
          line.speaker === "rohan"
            ? { stability: 0.35, similarity_boost: 0.82, style: 0.55 }
            : { stability: 0.65, similarity_boost: 0.8, style: 0.15 },
      }),
    }
  );
  if (!res.ok) {
    throw new Error(`ElevenLabs TTS failed (${res.status}): ${await res.text()}`);
  }
  fs.writeFileSync(outMp3, Buffer.from(await res.arrayBuffer()));
}

/**
 * Aligns spoken audio to EXACT verbatim word timestamps via ElevenLabs Forced Alignment.
 * Falls back cleanly to proportional word durations if API returns non-200.
 */
async function alignVerbatimWords(mp3Path, text, offsetSec, totalDurSec) {
  const rawWords = text.trim().split(/\s+/).filter(Boolean);
  try {
    const form = new FormData();
    form.append(
      "file",
      new Blob([fs.readFileSync(mp3Path)], { type: "audio/mpeg" }),
      "line.mp3"
    );
    form.append("text", text);

    const res = await fetch("https://api.elevenlabs.io/v1/forced-alignment", {
      method: "POST",
      headers: { "xi-api-key": ELEVENLABS_KEY },
      body: form,
    });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data.words) && data.words.length > 0) {
        return data.words.map((w) => ({
          word: w.text,
          start: offsetSec + Number(w.start),
          end: offsetSec + Number(w.end),
        }));
      }
    }
  } catch {
    // Fall through to exact proportional verbatim timing
  }

  // Exact verbatim fallback weighted by word length
  const totalWeight = rawWords.reduce((s, w) => s + Math.max(2, w.length), 0);
  let cursor = offsetSec;
  return rawWords.map((word) => {
    const wDur = (Math.max(2, word.length) / totalWeight) * totalDurSec;
    const item = { word, start: cursor, end: cursor + wDur };
    cursor += wDur;
    return item;
  });
}

function fmtAssTime(sec) {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = Math.floor(sec % 60);
  const cs = Math.floor((sec % 1) * 100);
  return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}.${String(cs).padStart(2, "0")}`;
}

/**
 * Generates an ASS subtitle file displaying 3-4 verbatim words per phrase
 * with the active spoken word highlighted in electric yellow (#FACC15 -> &H0015CCFA&).
 */
function buildAssSubtitles(allWords, assPath) {
  const header = `[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 0

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Default,Arial,62,&H00FFFFFF,&H0015CCFA,&H00000000,&HAA0A0C16,1,0,0,0,100,100,0,0,3,6,0,2,70,70,320,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
`;

  const lines = [];
  const chunkSize = 4;
  for (let i = 0; i < allWords.length; i += chunkSize) {
    const group = allWords.slice(i, i + chunkSize);
    for (let j = 0; j < group.length; j++) {
      const current = group[j];
      const rendered = group
        .map((w, idx) =>
          idx === j ? `{\\c&H0015CCFA&}${w.word}{\\c&H00FFFFFF&}` : w.word
        )
        .join(" ");
      lines.push(
        `Dialogue: 0,${fmtAssTime(current.start)},${fmtAssTime(current.end)},Default,,0,0,0,,${rendered}`
      );
    }
  }

  fs.writeFileSync(assPath, header + lines.join("\n") + "\n", "utf8");
}

async function uploadToSupabase(filePath, fileName) {
  if (!SUPABASE_URL || !SUPABASE_KEY) return null;
  const res = await fetch(`${SUPABASE_URL}/storage/v1/object/reels/${fileName}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${SUPABASE_KEY}`,
      "Content-Type": "video/mp4",
      "x-upsert": "true",
    },
    body: fs.readFileSync(filePath),
  });
  if (!res.ok) throw new Error(`Supabase upload failed (${res.status}): ${await res.text()}`);
  return `${SUPABASE_URL}/storage/v1/object/public/reels/${fileName}`;
}

async function main() {
  const args = process.argv.slice(2);
  const inboxDir = path.resolve(args[0] || "veo_inbox/ep01");
  const shouldUpload = args.includes("--upload");
  const scriptPath = path.join(inboxDir, "script.json");

  if (!fs.existsSync(scriptPath)) {
    throw new Error(`Missing script file: ${scriptPath}`);
  }
  if (!ELEVENLABS_KEY) {
    throw new Error("Missing ELEVENLABS_API_KEY");
  }

  const ep = JSON.parse(fs.readFileSync(scriptPath, "utf8"));
  const outDir = path.resolve("veo_output");
  const tmpDir = path.join(outDir, `_tmp_${ep.episodeId}`);
  fs.mkdirSync(tmpDir, { recursive: true });

  const ffmpegBin = getFfmpegBin();
  const audioInputs = [];
  const audioFilters = [];
  const audioLabels = [];
  const allWords = [];
  const segFiles = [];

  let cursor = 0.15;
  const gap = 0.18;

  for (let i = 0; i < ep.lines.length; i++) {
    const line = ep.lines[i];
    const clipPath = path.join(inboxDir, line.clip);
    if (!fs.existsSync(clipPath)) {
      throw new Error(`Missing Veo clip: ${clipPath} (generate it from hero_prompt_pack.md)`);
    }

    const mp3Path = path.join(tmpDir, `line_${i + 1}.mp3`);
    await synthLine(line, mp3Path);
    const dur = probeDuration(ffmpegBin, mp3Path, 2.5);
    const lineWords = await alignVerbatimWords(mp3Path, line.text, cursor, dur);
    allWords.push(...lineWords);

    const delayMs = Math.round(cursor * 1000);
    audioInputs.push("-i", mp3Path);
    audioFilters.push(`[${i}:a]aresample=48000,adelay=${delayMs}|${delayMs}[a${i}]`);
    audioLabels.push(`[a${i}]`);

    // Match clip length precisely to spoken line + gap
    const segDur = Number((dur + gap).toFixed(2));
    const segOut = path.join(tmpDir, `seg_${i + 1}.mp4`);
    execFileSync(
      ffmpegBin,
      [
        "-nostdin",
        "-y",
        "-stream_loop",
        "-1",
        "-i",
        clipPath,
        "-t",
        String(segDur),
        "-vf",
        "scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30",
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
    console.log(`✓ Line ${i + 1} [${line.speaker}] ${cursor.toFixed(2)}s -> ${(cursor + dur).toFixed(2)}s | "${line.text}"`);
    cursor += segDur;
  }

  // Mix voiceover track
  const voiceWav = path.join(tmpDir, "voice.wav");
  audioFilters.push(
    `${audioLabels.join("")}amix=inputs=${audioLabels.length}:duration=longest:dropout_transition=0,alimiter=limit=0.95[out]`
  );
  execFileSync(
    ffmpegBin,
    [
      "-nostdin",
      "-y",
      ...audioInputs,
      "-filter_complex",
      audioFilters.join(";"),
      "-map",
      "[out]",
      "-t",
      cursor.toFixed(2),
      "-ar",
      "48000",
      "-ac",
      "2",
      voiceWav,
    ],
    { stdio: "ignore" }
  );

  // Concat video clips
  const listPath = path.join(tmpDir, "segs.txt");
  fs.writeFileSync(
    listPath,
    segFiles.map((f) => `file '${f.replace(/\\/g, "/")}'`).join("\n") + "\n",
    "utf8"
  );

  // Generate exact verbatim word-by-word ASS subtitles
  const assPath = path.join(tmpDir, "captions.ass");
  buildAssSubtitles(allWords, assPath);
  const escAss = assPath.replace(/\\/g, "/").replace(/:/g, "\\:");

  const finalMp4 = path.join(outDir, `${ep.episodeId}.mp4`);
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
      voiceWav,
      "-vf",
      `ass='${escAss}'`,
      "-map",
      "0:v",
      "-map",
      "1:a",
      "-c:v",
      "libx264",
      "-preset",
      "veryfast",
      "-pix_fmt",
      "yuv420p",
      "-c:a",
      "aac",
      "-b:a",
      "192k",
      "-ar",
      "48000",
      "-shortest",
      "-movflags",
      "+faststart",
      finalMp4,
    ],
    { stdio: "ignore" }
  );

  console.log(`\n✅ FINAL VEO REEL READY: ${finalMp4} (${(fs.statSync(finalMp4).size / (1024 * 1024)).toFixed(2)} MB)`);

  if (shouldUpload) {
    const url = await uploadToSupabase(finalMp4, `${ep.episodeId}.mp4`);
    if (url) console.log(`☁️ UPLOADED TO SUPABASE: ${url}`);
  }
}

main().catch((err) => {
  console.error("❌ Error:", err.message || err);
  process.exit(1);
});
