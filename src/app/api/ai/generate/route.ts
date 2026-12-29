import { NextRequest, NextResponse } from "next/server";
import { readDb } from "@/lib/store";

interface GenerateRequest {
  topic: string;
  tone?: "casual" | "educational" | "bold" | "storytelling";
  ctaKeyword?: string;
}

export async function POST(req: NextRequest) {
  const body = (await req.json()) as GenerateRequest;
  const topic = body.topic?.trim();
  if (!topic) {
    return NextResponse.json({ error: "Topic is required" }, { status: 400 });
  }

  const tone = body.tone || "educational";
  const ctaKeyword = body.ctaKeyword?.trim().toUpperCase() || "LINK";
  const { settings } = readDb();

  if (settings.geminiApiKey) {
    try {
      const prompt = `Write a high-converting Instagram caption about: "${topic}".
Tone: ${tone}.
Include a hook on the first line, 3 short value bullets or a brief story, and a call-to-action telling readers to comment "${ctaKeyword}" to get the free resource in their DMs.
Then provide 8 relevant hashtags.
Respond ONLY as valid JSON: {"caption": "...", "hashtags": ["#tag1", "#tag2"]}`;

      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(
          settings.geminiApiKey
        )}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { responseMimeType: "application/json" },
          }),
        }
      );

      if (res.ok) {
        const json = (await res.json()) as {
          candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
        };
        const rawText = json.candidates?.[0]?.content?.parts?.[0]?.text;
        if (rawText) {
          const parsed = JSON.parse(rawText) as { caption: string; hashtags: string[] };
          return NextResponse.json({ ...parsed, provider: "gemini-free" });
        }
      }
    } catch {
      // Fall back to built-in free generator if Gemini fails or quota is hit
    }
  }

  // Built-in 100% free zero-API-key generator
  const hooks: Record<string, string> = {
    educational: `Stop scrolling if you want to master ${topic} in 2026.`,
    casual: `Honestly, ${topic} changed everything for me this week.`,
    bold: `Unpopular opinion: most people get ${topic} completely wrong.`,
    storytelling: `3 months ago I knew nothing about ${topic}. Here is what actually worked:`,
  };

  const caption = `${hooks[tone] || hooks.educational}

Here is the exact 3-step playbook:
1. Keep your workflow simple and repeatable
2. Automate the repetitive replies so you focus on creating
3. Track what converts and double down

Want my exact setup for free?
Comment "${ctaKeyword}" below and I'll DM it to you automatically!`;

  const slug = topic
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, "")
    .split(/\s+/)
    .filter((w) => w.length > 2)
    .slice(0, 3)
    .map((w) => `#${w}`);

  const hashtags = Array.from(
    new Set([
      ...slug,
      "#instagramgrowth",
      "#contentcreator",
      "#automation",
      "#digitalmarketing",
      "#creatortips",
    ])
  ).slice(0, 8);

  return NextResponse.json({
    caption,
    hashtags,
    provider: "built-in-free",
  });
}
