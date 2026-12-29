import { NextResponse } from "next/server";
import { fetchAccountAnalytics } from "@/lib/instagram-api";
import { readDb } from "@/lib/store";

export async function GET() {
  const db = readDb();
  const { settings, logs } = db;

  try {
    const analytics = await fetchAccountAnalytics(
      { accountId: settings.accountId, accessToken: settings.accessToken },
      settings.demoMode
    );
    return NextResponse.json({ analytics, logs });
  } catch (err) {
    const fallback = await fetchAccountAnalytics(
      { accountId: "", accessToken: "" },
      true
    );
    return NextResponse.json({
      analytics: fallback,
      logs,
      warning: err instanceof Error ? err.message : "Failed to fetch live insights",
    });
  }
}
