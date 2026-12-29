import { ImageResponse } from "next/og";
import { NextRequest } from "next/server";

export const runtime = "edge";

const THEME_GRADIENTS: Record<string, { bg: string; accent: string }> = {
  "AI & Automation": {
    bg: "linear-gradient(135deg, #09090b 0%, #1e1b4b 55%, #4c1d95 100%)",
    accent: "#f472b6",
  },
  "Viral Hooks & Growth": {
    bg: "linear-gradient(135deg, #09090b 0%, #3b0764 55%, #831843 100%)",
    accent: "#fb7185",
  },
  "Free Tools & Hacks": {
    bg: "linear-gradient(135deg, #020617 0%, #0f172a 50%, #064e3b 100%)",
    accent: "#34d399",
  },
  "Mindset & Mistakes": {
    bg: "linear-gradient(135deg, #09090b 0%, #27272a 50%, #7c2d12 100%)",
    accent: "#fbbf24",
  },
};

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const title = (searchParams.get("title") || "Stop Doing This Manually in 2026").slice(0, 120);
  const subtitle = (
    searchParams.get("subtitle") || "Save this post & comment LINK for the full free setup"
  ).slice(0, 140);
  const theme = searchParams.get("theme") || "AI & Automation";
  const badge = (searchParams.get("badge") || "VIRAL PLAYBOOK").slice(0, 32);

  const palette = THEME_GRADIENTS[theme] || THEME_GRADIENTS["AI & Automation"];

  return new ImageResponse(
    (
      <div
        style={{
          width: "1080px",
          height: "1080px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "84px",
          background: palette.bg,
          color: "#ffffff",
          fontFamily: "sans-serif",
        }}
      >
        {/* Top Badge */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div
            style={{
              display: "flex",
              padding: "14px 28px",
              borderRadius: "999px",
              background: "rgba(255,255,255,0.1)",
              border: `2px solid ${palette.accent}`,
              color: palette.accent,
              fontSize: "26px",
              fontWeight: 700,
              letterSpacing: "2px",
            }}
          >
            {badge.toUpperCase()}
          </div>
          <div style={{ fontSize: "26px", color: "#a1a1aa", fontWeight: 600 }}>{theme}</div>
        </div>

        {/* Main Hook */}
        <div style={{ display: "flex", flexDirection: "column", gap: "32px" }}>
          <div
            style={{
              fontSize: "74px",
              fontWeight: 800,
              lineHeight: 1.12,
              letterSpacing: "-1.5px",
              color: "#ffffff",
            }}
          >
            {title}
          </div>
          <div
            style={{
              fontSize: "34px",
              lineHeight: 1.4,
              color: "#d4d4d8",
              fontWeight: 500,
            }}
          >
            {subtitle}
          </div>
        </div>

        {/* Footer CTA */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "2px solid rgba(255,255,255,0.14)",
            paddingTop: "36px",
          }}
        >
          <div style={{ fontSize: "28px", fontWeight: 700, color: palette.accent }}>
            Save • Share • Follow for more
          </div>
          <div style={{ fontSize: "24px", color: "#a1a1aa" }}>Swipe / Check Caption →</div>
        </div>
      </div>
    ),
    {
      width: 1080,
      height: 1080,
    }
  );
}
