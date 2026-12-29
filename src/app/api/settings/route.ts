import { NextRequest, NextResponse } from "next/server";
import { readDb, updateSettings } from "@/lib/store";

function maskSecret(val: string): string {
  if (!val) return "";
  if (val.length <= 8) return "••••••••";
  return `${val.slice(0, 4)}••••${val.slice(-4)}`;
}

export async function GET() {
  const { settings } = readDb();
  return NextResponse.json({
    settings: {
      accountId: settings.accountId,
      hasAccessToken: Boolean(settings.accessToken),
      accessTokenPreview: maskSecret(settings.accessToken),
      verifyToken: settings.verifyToken,
      hasAppSecret: Boolean(settings.appSecret),
      hasGeminiApiKey: Boolean(settings.geminiApiKey),
      demoMode: settings.demoMode,
    },
  });
}

export async function POST(req: NextRequest) {
  const body = (await req.json()) as {
    accountId?: string;
    accessToken?: string;
    verifyToken?: string;
    appSecret?: string;
    geminiApiKey?: string;
    demoMode?: boolean;
  };

  const current = readDb().settings;
  const updated = updateSettings({
    accountId: body.accountId !== undefined ? body.accountId.trim() : current.accountId,
    accessToken:
      body.accessToken !== undefined && body.accessToken.trim() !== ""
        ? body.accessToken.trim()
        : current.accessToken,
    verifyToken:
      body.verifyToken !== undefined ? body.verifyToken.trim() : current.verifyToken,
    appSecret:
      body.appSecret !== undefined && body.appSecret.trim() !== ""
        ? body.appSecret.trim()
        : current.appSecret,
    geminiApiKey:
      body.geminiApiKey !== undefined && body.geminiApiKey.trim() !== ""
        ? body.geminiApiKey.trim()
        : current.geminiApiKey,
    demoMode: body.demoMode !== undefined ? body.demoMode : current.demoMode,
  });

  return NextResponse.json({
    ok: true,
    demoMode: updated.demoMode,
  });
}
