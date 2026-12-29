import { NextRequest, NextResponse } from "next/server";
import { deleteRule, getRules, saveRule } from "@/lib/store";
import type { AutomationRule, MatchMode, TriggerType } from "@/lib/types";

export async function GET() {
  return NextResponse.json({ rules: getRules() });
}

export async function POST(req: NextRequest) {
  const body = (await req.json()) as Partial<AutomationRule> & {
    keywordsInput?: string;
  };

  if (!body.name || !body.dmMessage) {
    return NextResponse.json(
      { error: "Rule name and DM message are required." },
      { status: 400 }
    );
  }

  const keywords = Array.isArray(body.keywords)
    ? body.keywords
    : (body.keywordsInput || "")
        .split(",")
        .map((k) => k.trim())
        .filter(Boolean);

  const rule: AutomationRule = {
    id: body.id || `rule_${Date.now()}`,
    name: body.name.trim(),
    enabled: body.enabled ?? true,
    triggerType: (body.triggerType as TriggerType) || "comment",
    matchMode: (body.matchMode as MatchMode) || "contains",
    keywords,
    publicReply: body.publicReply?.trim() || undefined,
    dmMessage: body.dmMessage.trim(),
    postId: body.postId?.trim() || undefined,
    triggerCount: body.triggerCount ?? 0,
    createdAt: body.createdAt || new Date().toISOString(),
  };

  const saved = saveRule(rule);
  return NextResponse.json({ rule: saved });
}

export async function PATCH(req: NextRequest) {
  const body = (await req.json()) as { id?: string; enabled?: boolean };
  if (!body.id) {
    return NextResponse.json({ error: "Missing rule id" }, { status: 400 });
  }
  const existing = getRules().find((r) => r.id === body.id);
  if (!existing) {
    return NextResponse.json({ error: "Rule not found" }, { status: 404 });
  }
  const updated = saveRule({
    ...existing,
    enabled: body.enabled ?? !existing.enabled,
  });
  return NextResponse.json({ rule: updated });
}

export async function DELETE(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing id" }, { status: 400 });
  }
  const removed = deleteRule(id);
  return NextResponse.json({ ok: removed });
}
