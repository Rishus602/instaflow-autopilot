"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Activity,
  BarChart3,
  Bot,
  Calendar,
  CheckCircle2,
  Clock,
  Copy,
  Flame,
  Instagram,
  MessageSquareHeart,
  Play,
  Plus,
  RefreshCw,
  Rocket,
  Send,
  Settings,
  Sparkles,
  Trash2,
  TrendingUp,
  Zap,
} from "lucide-react";
import type {
  AccountAnalytics,
  ActivityLog,
  AutopilotConfig,
  AutomationRule,
  MatchMode,
  MediaType,
  OptimizationInsight,
  ScheduledPost,
  TriggerType,
} from "@/lib/types";

type TabId = "overview" | "autopilot" | "automations" | "scheduler" | "ai" | "settings";

interface SettingsState {
  accountId: string;
  hasAccessToken: boolean;
  accessTokenPreview: string;
  verifyToken: string;
  hasAppSecret: boolean;
  hasGeminiApiKey: boolean;
  demoMode: boolean;
}

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const [analytics, setAnalytics] = useState<AccountAnalytics | null>(null);
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [rules, setRules] = useState<AutomationRule[]>([]);
  const [posts, setPosts] = useState<ScheduledPost[]>([]);
  const [settings, setSettings] = useState<SettingsState | null>(null);
  const [autopilot, setAutopilot] = useState<AutopilotConfig | null>(null);
  const [insights, setInsights] = useState<OptimizationInsight[]>([]);
  const [autopilotBusy, setAutopilotBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<string | null>(null);

  // Rule builder state
  const [ruleName, setRuleName] = useState("");
  const [ruleTrigger, setRuleTrigger] = useState<TriggerType>("comment");
  const [ruleMatchMode, setRuleMatchMode] = useState<MatchMode>("contains");
  const [ruleKeywords, setRuleKeywords] = useState("link, free, guide");
  const [rulePublicReply, setRulePublicReply] = useState(
    "Sent to your DMs, @{{username}}!"
  );
  const [ruleDmMessage, setRuleDmMessage] = useState(
    "Hey {{username}}! Here is the link you asked for: https://example.com"
  );

  // Simulator state
  const [simType, setSimType] = useState<TriggerType>("comment");
  const [simUsername, setSimUsername] = useState("alex_creator");
  const [simText, setSimText] = useState("Can you send me the link?");

  // Post scheduler state
  const [postMediaType, setPostMediaType] = useState<MediaType>("IMAGE");
  const [postMediaUrl, setPostMediaUrl] = useState(
    "https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=1080&q=80"
  );
  const [postCaption, setPostCaption] = useState("");
  const [postHashtags, setPostHashtags] = useState("#instagram #automation #creator");
  const [postScheduleTime, setPostScheduleTime] = useState(() => {
    const d = new Date(Date.now() + 3600 * 1000);
    return d.toISOString().slice(0, 16);
  });

  // AI Studio state
  const [aiTopic, setAiTopic] = useState("How to automate Instagram DMs for free");
  const [aiTone, setAiTone] = useState<"educational" | "casual" | "bold" | "storytelling">(
    "educational"
  );
  const [aiCtaKeyword, setAiCtaKeyword] = useState("LINK");
  const [aiResult, setAiResult] = useState<{
    caption: string;
    hashtags: string[];
    provider: string;
  } | null>(null);
  const [aiLoading, setAiLoading] = useState(false);

  // Settings form state
  const [formAccountId, setFormAccountId] = useState("");
  const [formAccessToken, setFormAccessToken] = useState("");
  const [formVerifyToken, setFormVerifyToken] = useState("my_free_ig_secret_2026");
  const [formAppSecret, setFormAppSecret] = useState("");
  const [formGeminiKey, setFormGeminiKey] = useState("");
  const [formDemoMode, setFormDemoMode] = useState(true);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 4000);
  };

  const refreshAll = useCallback(async () => {
    setLoading(true);
    try {
      const [analyticsRes, rulesRes, postsRes, settingsRes, autopilotRes] =
        await Promise.all([
          fetch("/api/analytics"),
          fetch("/api/rules"),
          fetch("/api/posts"),
          fetch("/api/settings"),
          fetch("/api/autopilot"),
        ]);
      const analyticsJson = await analyticsRes.json();
      const rulesJson = await rulesRes.json();
      const postsJson = await postsRes.json();
      const settingsJson = await settingsRes.json();
      const autopilotJson = await autopilotRes.json();

      setAnalytics(analyticsJson.analytics);
      setLogs(analyticsJson.logs || []);
      setRules(rulesJson.rules || []);
      setPosts(postsJson.posts || []);
      setSettings(settingsJson.settings);
      setAutopilot(autopilotJson.autopilot || null);
      setInsights(autopilotJson.insights || []);

      if (settingsJson.settings) {
        setFormAccountId(settingsJson.settings.accountId || "");
        setFormVerifyToken(settingsJson.settings.verifyToken || "my_free_ig_secret_2026");
        setFormDemoMode(settingsJson.settings.demoMode);
      }
    } catch {
      showToast("Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshAll();
  }, [refreshAll]);

  const handleCreateRule = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/rules", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: ruleName,
        triggerType: ruleTrigger,
        matchMode: ruleMatchMode,
        keywordsInput: ruleKeywords,
        publicReply: ruleTrigger === "comment" ? rulePublicReply : undefined,
        dmMessage: ruleDmMessage,
      }),
    });
    if (res.ok) {
      setRuleName("");
      showToast("Automation rule created!");
      refreshAll();
    } else {
      const err = await res.json();
      showToast(err.error || "Failed to create rule");
    }
  };

  const handleToggleRule = async (rule: AutomationRule) => {
    await fetch("/api/rules", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: rule.id, enabled: !rule.enabled }),
    });
    refreshAll();
  };

  const handleDeleteRule = async (id: string) => {
    await fetch(`/api/rules?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    showToast("Rule deleted");
    refreshAll();
  };

  const handleSimulateWebhook = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload =
      simType === "comment"
        ? {
            simulate: true,
            entry: [
              {
                changes: [
                  {
                    field: "comments",
                    value: {
                      id: `sim_${Date.now()}`,
                      text: simText,
                      from: { id: "sim_user_99", username: simUsername },
                    },
                  },
                ],
              },
            ],
          }
        : {
            simulate: true,
            entry: [
              {
                messaging: [
                  {
                    sender: { id: "sim_user_99", username: simUsername },
                    message: { text: simText },
                  },
                ],
              },
            ],
          };

    const res = await fetch("/api/webhook/instagram", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (data.actionsTaken?.length) {
      showToast(data.actionsTaken.join(" • "));
    } else {
      showToast("No active rule matched that message.");
    }
    refreshAll();
  };

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/posts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mediaType: postMediaType,
        mediaUrl: postMediaUrl,
        caption: postCaption,
        hashtagsInput: postHashtags,
        scheduledFor: new Date(postScheduleTime).toISOString(),
        status: "scheduled",
      }),
    });
    if (res.ok) {
      setPostCaption("");
      showToast("Post scheduled!");
      refreshAll();
    } else {
      const err = await res.json();
      showToast(err.error || "Failed to schedule post");
    }
  };

  const handlePublishNow = async (id: string) => {
    const res = await fetch("/api/posts", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, action: "publish_now" }),
    });
    const data = await res.json();
    if (res.ok) {
      showToast(data.simulated ? "Published in Demo Mode!" : "Published to Instagram!");
    } else {
      showToast(data.error || "Publish failed");
    }
    refreshAll();
  };

  const handleRunCronQueue = async () => {
    const res = await fetch("/api/cron/publish", { method: "POST" });
    const data = await res.json();
    showToast(`Cron checked: ${data.processed} due post(s) processed.`);
    refreshAll();
  };

  const handleDeletePost = async (id: string) => {
    await fetch(`/api/posts?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    showToast("Post removed");
    refreshAll();
  };

  const handleGenerateAi = async (e: React.FormEvent) => {
    e.preventDefault();
    setAiLoading(true);
    try {
      const res = await fetch("/api/ai/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: aiTopic,
          tone: aiTone,
          ctaKeyword: aiCtaKeyword,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setAiResult(data);
      } else {
        showToast(data.error || "Generation failed");
      }
    } finally {
      setAiLoading(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        accountId: formAccountId,
        accessToken: formAccessToken,
        verifyToken: formVerifyToken,
        appSecret: formAppSecret,
        geminiApiKey: formGeminiKey,
        demoMode: formDemoMode,
      }),
    });
    if (res.ok) {
      setFormAccessToken("");
      setFormAppSecret("");
      setFormGeminiKey("");
      showToast("Settings saved!");
      refreshAll();
    }
  };

  const handleAutopilotAction = async (
    action: "save_config" | "generate_month" | "analyze_optimize"
  ) => {
    setAutopilotBusy(true);
    try {
      const res = await fetch("/api/autopilot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          config: autopilot,
          days: 30,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        if (action === "generate_month") {
          showToast(`Generated & scheduled ${data.generatedCount} days of viral posts!`);
        } else if (action === "analyze_optimize") {
          showToast(data.insight?.summary || "SEO & queue optimized!");
        } else {
          showToast("Autopilot settings saved!");
        }
        refreshAll();
      } else {
        showToast(data.error || "Autopilot action failed");
      }
    } finally {
      setAutopilotBusy(false);
    }
  };

  const navItems: Array<{ id: TabId; label: string; icon: React.ReactNode }> = [
    { id: "overview", label: "Overview", icon: <BarChart3 className="w-4 h-4" /> },
    { id: "autopilot", label: "24/7 Viral Autopilot", icon: <Rocket className="w-4 h-4" /> },
    { id: "automations", label: "Auto-DM & Replies", icon: <Bot className="w-4 h-4" /> },
    { id: "scheduler", label: "Post Scheduler", icon: <Calendar className="w-4 h-4" /> },
    { id: "ai", label: "AI Caption Studio", icon: <Sparkles className="w-4 h-4" /> },
    { id: "settings", label: "Setup & Free Hosting", icon: <Settings className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-zinc-800 bg-zinc-950/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-amber-500 via-pink-500 to-purple-600 shadow-lg shadow-pink-500/20">
              <Instagram className="h-5 w-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold tracking-tight">InstaFlow Free</h1>
                <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-xs font-medium text-emerald-400">
                  $0/mo Self-Hosted
                </span>
              </div>
              <p className="text-xs text-zinc-400">
                Official Instagram Graph API • Auto-DM • Scheduler • AI Studio
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${
                settings?.demoMode
                  ? "border border-amber-500/30 bg-amber-500/10 text-amber-300"
                  : "border border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  settings?.demoMode ? "bg-amber-400" : "bg-emerald-400"
                }`}
              />
              {settings?.demoMode ? "Demo Mode (Safe Sandbox)" : "Live Meta API"}
            </span>
            <button
              onClick={refreshAll}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-300 hover:bg-zinc-800"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 sm:px-6">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-medium whitespace-nowrap transition ${
                activeTab === item.id
                  ? "border-pink-500 text-white"
                  : "border-transparent text-zinc-400 hover:text-zinc-200"
              }`}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </div>
      </header>

      {/* Toast Notification */}
      {toast && (
        <div className="fixed right-5 bottom-5 z-50 flex items-center gap-2 rounded-xl border border-pink-500/30 bg-zinc-900 px-4 py-3 text-sm font-medium text-white shadow-2xl">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          {toast}
        </div>
      )}

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {/* TAB 1: OVERVIEW */}
        {activeTab === "overview" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard
                title="Followers"
                value={analytics?.followersCount.toLocaleString() || "0"}
                subtitle={`@${analytics?.username || "account"}`}
                icon={<Instagram className="h-5 w-5 text-pink-400" />}
              />
              <StatCard
                title="28-Day Reach"
                value={analytics?.reach28d.toLocaleString() || "0"}
                subtitle={`${analytics?.impressions28d.toLocaleString() || 0} impressions`}
                icon={<Flame className="h-5 w-5 text-amber-400" />}
              />
              <StatCard
                title="Engagement Rate"
                value={`${analytics?.engagementRate || 0}%`}
                subtitle={`${analytics?.profileViews28d.toLocaleString() || 0} profile views`}
                icon={<MessageSquareHeart className="h-5 w-5 text-purple-400" />}
              />
              <StatCard
                title="Active Automations"
                value={String(rules.filter((r) => r.enabled).length)}
                subtitle={`${posts.filter((p) => p.status === "scheduled").length} posts scheduled`}
                icon={<Zap className="h-5 w-5 text-emerald-400" />}
              />
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              {/* Recent Media */}
              <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5 lg:col-span-2">
                <h2 className="mb-4 text-base font-semibold">Recent Media Performance</h2>
                <div className="space-y-3">
                  {(analytics?.recentMedia || []).map((media) => (
                    <div
                      key={media.id}
                      className="flex items-start justify-between gap-4 rounded-xl border border-zinc-800/80 bg-zinc-950/60 p-3.5"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="mb-1 flex items-center gap-2">
                          <span className="rounded bg-zinc-800 px-2 py-0.5 text-[11px] font-medium text-zinc-300">
                            {media.media_type}
                          </span>
                          <span className="text-xs text-zinc-500">
                            {new Date(media.timestamp).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="truncate text-sm text-zinc-200">{media.caption}</p>
                      </div>
                      <div className="flex shrink-0 items-center gap-4 text-xs text-zinc-400">
                        <span>❤️ {media.like_count}</span>
                        <span>💬 {media.comments_count}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Activity Log */}
              <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5">
                <div className="mb-4 flex items-center gap-2">
                  <Activity className="h-4 w-4 text-pink-400" />
                  <h2 className="text-base font-semibold">Live Activity Log</h2>
                </div>
                <div className="max-h-80 space-y-2.5 overflow-y-auto pr-1">
                  {logs.length === 0 ? (
                    <p className="text-sm text-zinc-500">No activity yet.</p>
                  ) : (
                    logs.map((log) => (
                      <div
                        key={log.id}
                        className="rounded-xl border border-zinc-800/80 bg-zinc-950/60 p-3 text-xs"
                      >
                        <div className="mb-1 flex items-center justify-between text-zinc-400">
                          <span className="font-medium text-pink-400">
                            {log.username ? `@${log.username}` : log.type}
                          </span>
                          <span>{new Date(log.timestamp).toLocaleTimeString()}</span>
                        </div>
                        <p className="text-zinc-300">{log.message}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: 24/7 VIRAL AUTOPILOT */}
        {activeTab === "autopilot" && autopilot && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="space-y-4 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6">
              <div className="flex items-center gap-2">
                <Rocket className="h-5 w-5 text-pink-400" />
                <h2 className="text-lg font-semibold">24/7 Cloud Autopilot</h2>
              </div>
              <p className="text-xs text-zinc-400">
                Runs via GitHub Actions + Vercel/Netlify even when your laptop is shut
                down. Auto-generates 30 days of viral posts, analyzes reach, optimizes SEO,
                and replenishes the queue automatically.
              </p>

              <label className="flex items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-950 p-3 text-sm">
                <input
                  type="checkbox"
                  checked={autopilot.enabled}
                  onChange={(e) =>
                    setAutopilot({ ...autopilot, enabled: e.target.checked })
                  }
                  className="h-4 w-4 accent-pink-500"
                />
                <span>Enable 24/7 Autonomous Loop</span>
              </label>

              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-400">
                  Your Niche / Theme Focus
                </label>
                <input
                  type="text"
                  value={autopilot.niche}
                  onChange={(e) =>
                    setAutopilot({ ...autopilot, niche: e.target.value })
                  }
                  className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-white"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-400">
                  Target Audience
                </label>
                <input
                  type="text"
                  value={autopilot.targetAudience}
                  onChange={(e) =>
                    setAutopilot({ ...autopilot, targetAudience: e.target.value })
                  }
                  className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-400">
                    DM CTA Keyword
                  </label>
                  <input
                    type="text"
                    value={autopilot.ctaKeyword}
                    onChange={(e) =>
                      setAutopilot({ ...autopilot, ctaKeyword: e.target.value })
                    }
                    className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-400">
                    Replenish Threshold
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={30}
                    value={autopilot.autoReplenishThresholdDays}
                    onChange={(e) =>
                      setAutopilot({
                        ...autopilot,
                        autoReplenishThresholdDays: Number(e.target.value) || 7,
                      })
                    }
                    className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-white"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-400">
                  Public App URL (for dynamic /api/media/card PNGs)
                </label>
                <input
                  type="url"
                  value={autopilot.publicBaseUrl}
                  onChange={(e) =>
                    setAutopilot({ ...autopilot, publicBaseUrl: e.target.value })
                  }
                  className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-white"
                />
              </div>

              <div className="space-y-2 pt-2">
                <button
                  type="button"
                  disabled={autopilotBusy}
                  onClick={() => handleAutopilotAction("save_config")}
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-900 py-2 text-xs font-semibold text-zinc-200 hover:bg-zinc-800"
                >
                  Save Autopilot Settings
                </button>
                <button
                  type="button"
                  disabled={autopilotBusy}
                  onClick={() => handleAutopilotAction("generate_month")}
                  className="w-full rounded-lg bg-gradient-to-r from-pink-500 to-purple-600 py-2.5 text-sm font-semibold text-white hover:opacity-95 disabled:opacity-50"
                >
                  {autopilotBusy
                    ? "Working..."
                    : "Generate & Schedule 30-Day Viral Plan"}
                </button>
                <button
                  type="button"
                  disabled={autopilotBusy}
                  onClick={() => handleAutopilotAction("analyze_optimize")}
                  className="w-full rounded-lg border border-emerald-500/40 bg-emerald-500/15 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/25"
                >
                  Analyze Performance & Optimize SEO Now
                </button>
              </div>
            </div>

            <div className="space-y-6 lg:col-span-2">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <StatCard
                  title="Winning Theme"
                  value={autopilot.winningTheme || "AI & Automation"}
                  subtitle="Auto-weighted in next batch"
                  icon={<TrendingUp className="h-5 w-5 text-emerald-400" />}
                />
                <StatCard
                  title="Scheduled Queue"
                  value={`${posts.filter((p) => p.status === "scheduled").length} days`}
                  subtitle={`Auto-refills below ${autopilot.autoReplenishThresholdDays} days`}
                  icon={<Calendar className="h-5 w-5 text-pink-400" />}
                />
                <StatCard
                  title="Last SEO Optimization"
                  value={
                    autopilot.lastOptimizedAt
                      ? new Date(autopilot.lastOptimizedAt).toLocaleTimeString()
                      : "Pending"
                  }
                  subtitle="Runs automatically via cron"
                  icon={<Sparkles className="h-5 w-5 text-amber-400" />}
                />
              </div>

              <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6">
                <h3 className="mb-4 text-base font-semibold">
                  Self-Optimization & SEO Insights ({insights.length})
                </h3>
                {insights.length === 0 ? (
                  <p className="text-sm text-zinc-400">
                    Click &ldquo;Generate &amp; Schedule 30-Day Viral Plan&rdquo; and then
                    &ldquo;Analyze Performance &amp; Optimize SEO Now&rdquo; to see live
                    optimization insights here.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {insights.map((ins) => (
                      <div
                        key={ins.id}
                        className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-4"
                      >
                        <div className="mb-1 flex items-center justify-between text-xs">
                          <span className="font-semibold text-emerald-400">
                            Winner: {ins.winningTheme}
                          </span>
                          <span className="text-zinc-500">
                            {new Date(ins.timestamp).toLocaleString()}
                          </span>
                        </div>
                        <p className="text-sm text-zinc-200">{ins.summary}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: AUTO-DM & COMMENT REPLIES */}
        {activeTab === "automations" && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* Left: Rule Builder + Simulator */}
            <div className="space-y-6">
              <form
                onSubmit={handleCreateRule}
                className="space-y-4 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5"
              >
                <div className="flex items-center gap-2">
                  <Plus className="h-4 w-4 text-pink-400" />
                  <h2 className="text-base font-semibold">New Auto-Reply Rule</h2>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-400">
                    Rule Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Send Free PDF on 'GUIDE'"
                    value={ruleName}
                    onChange={(e) => setRuleName(e.target.value)}
                    className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-white outline-none focus:border-pink-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-zinc-400">
                      Trigger
                    </label>
                    <select
                      value={ruleTrigger}
                      onChange={(e) => setRuleTrigger(e.target.value as TriggerType)}
                      className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-white outline-none focus:border-pink-500"
                    >
                      <option value="comment">Comment on Post/Reel</option>
                      <option value="dm">Incoming DM</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-zinc-400">
                      Match Mode
                    </label>
                    <select
                      value={ruleMatchMode}
                      onChange={(e) => setRuleMatchMode(e.target.value as MatchMode)}
                      className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-white outline-none focus:border-pink-500"
                    >
                      <option value="contains">Contains Keyword</option>
                      <option value="exact">Exact Match</option>
                      <option value="any">Any Message</option>
                    </select>
                  </div>
                </div>

                {ruleMatchMode !== "any" && (
                  <div>
                    <label className="mb-1 block text-xs font-medium text-zinc-400">
                      Keywords (comma-separated)
                    </label>
                    <input
                      type="text"
                      value={ruleKeywords}
                      onChange={(e) => setRuleKeywords(e.target.value)}
                      className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-white outline-none focus:border-pink-500"
                    />
                  </div>
                )}

                {ruleTrigger === "comment" && (
                  <div>
                    <label className="mb-1 block text-xs font-medium text-zinc-400">
                      Public Comment Reply (optional)
                    </label>
                    <input
                      type="text"
                      value={rulePublicReply}
                      onChange={(e) => setRulePublicReply(e.target.value)}
                      className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-white outline-none focus:border-pink-500"
                    />
                  </div>
                )}

                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-400">
                    Auto-DM Message (supports {"{{username}}"} & {"{{keyword}}"})
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={ruleDmMessage}
                    onChange={(e) => setRuleDmMessage(e.target.value)}
                    className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-white outline-none focus:border-pink-500"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full rounded-lg bg-gradient-to-r from-pink-500 to-purple-600 py-2.5 text-sm font-semibold text-white hover:opacity-95"
                >
                  Save Automation Rule
                </button>
              </form>

              {/* Webhook Simulator */}
              <form
                onSubmit={handleSimulateWebhook}
                className="space-y-3 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5"
              >
                <div className="flex items-center gap-2">
                  <Play className="h-4 w-4 text-emerald-400" />
                  <h2 className="text-base font-semibold">Test / Simulate Event</h2>
                </div>
                <p className="text-xs text-zinc-400">
                  Simulate an incoming Instagram comment or DM to verify your rules before
                  connecting Meta.
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={simType}
                    onChange={(e) => setSimType(e.target.value as TriggerType)}
                    className="rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-white"
                  >
                    <option value="comment">Comment</option>
                    <option value="dm">Direct Message</option>
                  </select>
                  <input
                    type="text"
                    value={simUsername}
                    onChange={(e) => setSimUsername(e.target.value)}
                    placeholder="username"
                    className="rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-white"
                  />
                </div>
                <input
                  type="text"
                  value={simText}
                  onChange={(e) => setSimText(e.target.value)}
                  placeholder="Incoming message text..."
                  className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-white"
                />
                <button
                  type="submit"
                  className="w-full rounded-lg border border-emerald-500/40 bg-emerald-500/15 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/25"
                >
                  Run Simulation
                </button>
              </form>
            </div>

            {/* Right: Active Rules List */}
            <div className="space-y-4 lg:col-span-2">
              <h2 className="text-base font-semibold">
                Automation Rules ({rules.length})
              </h2>
              {rules.map((rule) => (
                <div
                  key={rule.id}
                  className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase ${
                            rule.triggerType === "comment"
                              ? "bg-pink-500/15 text-pink-300"
                              : "bg-purple-500/15 text-purple-300"
                          }`}
                        >
                          {rule.triggerType}
                        </span>
                        <h3 className="font-semibold text-white">{rule.name}</h3>
                      </div>
                      <p className="mt-1 text-xs text-zinc-400">
                        Mode: <span className="text-zinc-200">{rule.matchMode}</span> •
                        Keywords:{" "}
                        <span className="text-zinc-200">
                          {rule.keywords.length ? rule.keywords.join(", ") : "All"}
                        </span>{" "}
                        • Triggered{" "}
                        <span className="font-semibold text-emerald-400">
                          {rule.triggerCount}x
                        </span>
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleToggleRule(rule)}
                        className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
                          rule.enabled
                            ? "bg-emerald-500/15 text-emerald-300"
                            : "bg-zinc-800 text-zinc-400"
                        }`}
                      >
                        {rule.enabled ? "Active" : "Paused"}
                      </button>
                      <button
                        onClick={() => handleDeleteRule(rule.id)}
                        className="rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-800 hover:text-red-400"
                        title="Delete rule"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {rule.publicReply && (
                      <div className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-3">
                        <div className="mb-1 text-[11px] font-medium text-zinc-400">
                          Public Comment Reply
                        </div>
                        <p className="text-xs text-zinc-200">{rule.publicReply}</p>
                      </div>
                    )}
                    <div className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-3">
                      <div className="mb-1 text-[11px] font-medium text-zinc-400">
                        Auto-DM Message
                      </div>
                      <p className="text-xs text-zinc-200">{rule.dmMessage}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: POST SCHEDULER */}
        {activeTab === "scheduler" && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <form
              onSubmit={handleCreatePost}
              className="space-y-4 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5"
            >
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-pink-400" />
                <h2 className="text-base font-semibold">Schedule Post / Reel</h2>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-400">
                  Media Type
                </label>
                <select
                  value={postMediaType}
                  onChange={(e) => setPostMediaType(e.target.value as MediaType)}
                  className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-white"
                >
                  <option value="IMAGE">Single Image</option>
                  <option value="REELS">Reel (Video URL)</option>
                  <option value="CAROUSEL">Carousel</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-400">
                  Public Media URL (JPEG/PNG/MP4)
                </label>
                <input
                  type="url"
                  required
                  value={postMediaUrl}
                  onChange={(e) => setPostMediaUrl(e.target.value)}
                  className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-white"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-400">
                  Caption
                </label>
                <textarea
                  rows={4}
                  required
                  value={postCaption}
                  onChange={(e) => setPostCaption(e.target.value)}
                  placeholder="Write your caption or generate one in AI Studio..."
                  className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-white"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-400">
                  Hashtags
                </label>
                <input
                  type="text"
                  value={postHashtags}
                  onChange={(e) => setPostHashtags(e.target.value)}
                  className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-white"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-400">
                  Schedule Date & Time
                </label>
                <input
                  type="datetime-local"
                  required
                  value={postScheduleTime}
                  onChange={(e) => setPostScheduleTime(e.target.value)}
                  className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-white"
                />
              </div>

              <button
                type="submit"
                className="w-full rounded-lg bg-gradient-to-r from-pink-500 to-purple-600 py-2.5 text-sm font-semibold text-white hover:opacity-95"
              >
                Add to Schedule Queue
              </button>
            </form>

            <div className="space-y-4 lg:col-span-2">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold">
                  Scheduled & Published Queue ({posts.length})
                </h2>
                <button
                  onClick={handleRunCronQueue}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-zinc-800"
                >
                  <Clock className="h-3.5 w-3.5 text-pink-400" />
                  Process Due Queue Now
                </button>
              </div>

              {posts.map((post) => (
                <div
                  key={post.id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5 sm:flex-row"
                >
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded bg-zinc-800 px-2 py-0.5 text-[11px] font-semibold">
                        {post.mediaType}
                      </span>
                      <StatusBadge status={post.status} />
                      {post.theme && (
                        <span className="rounded bg-purple-500/15 px-2 py-0.5 text-[11px] text-purple-300">
                          {post.theme}
                        </span>
                      )}
                      {post.seoScore !== undefined && (
                        <span className="rounded bg-emerald-500/15 px-2 py-0.5 text-[11px] font-semibold text-emerald-300">
                          SEO {post.seoScore}/100
                        </span>
                      )}
                      <span className="text-xs text-zinc-400">
                        {new Date(post.scheduledFor).toLocaleString()}
                      </span>
                    </div>
                    <p className="text-sm whitespace-pre-line text-zinc-200">
                      {post.caption}
                    </p>
                    {post.script && (
                      <div className="rounded-lg border border-zinc-800 bg-zinc-950/70 p-2.5 text-xs whitespace-pre-line text-zinc-400">
                        <span className="font-semibold text-zinc-300">Reel/Carousel Script:</span>
                        {"\n"}
                        {post.script}
                      </div>
                    )}
                    <p className="text-xs text-pink-400">{post.hashtags.join(" ")}</p>
                    {post.error && (
                      <p className="text-xs text-red-400">Error: {post.error}</p>
                    )}
                  </div>

                  <div className="flex shrink-0 items-start gap-2">
                    {post.status !== "published" && (
                      <button
                        onClick={() => handlePublishNow(post.id)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/25"
                      >
                        <Send className="h-3.5 w-3.5" />
                        Publish Now
                      </button>
                    )}
                    <button
                      onClick={() => handleDeletePost(post.id)}
                      className="rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-800 hover:text-red-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: AI CAPTION STUDIO */}
        {activeTab === "ai" && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <form
              onSubmit={handleGenerateAi}
              className="space-y-4 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6"
            >
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-pink-400" />
                <h2 className="text-lg font-semibold">Free AI Caption & Hashtag Studio</h2>
              </div>
              <p className="text-xs text-zinc-400">
                Uses Google Gemini Free Tier if you add a free{" "}
                <code className="text-zinc-200">GEMINI_API_KEY</code>, or our built-in
                zero-cost template engine when no key is set.
              </p>

              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-400">
                  Post Topic / Idea
                </label>
                <input
                  type="text"
                  required
                  value={aiTopic}
                  onChange={(e) => setAiTopic(e.target.value)}
                  className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-400">
                    Tone
                  </label>
                  <select
                    value={aiTone}
                    onChange={(e) =>
                      setAiTone(
                        e.target.value as
                          | "educational"
                          | "casual"
                          | "bold"
                          | "storytelling"
                      )
                    }
                    className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-white"
                  >
                    <option value="educational">Educational</option>
                    <option value="casual">Casual</option>
                    <option value="bold">Bold / Contrarian</option>
                    <option value="storytelling">Storytelling</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-400">
                    Auto-DM CTA Keyword
                  </label>
                  <input
                    type="text"
                    value={aiCtaKeyword}
                    onChange={(e) => setAiCtaKeyword(e.target.value)}
                    className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-white"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={aiLoading}
                className="w-full rounded-lg bg-gradient-to-r from-pink-500 to-purple-600 py-2.5 text-sm font-semibold text-white hover:opacity-95 disabled:opacity-50"
              >
                {aiLoading ? "Generating..." : "Generate Caption & Hashtags"}
              </button>
            </form>

            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6">
              <h3 className="mb-3 text-base font-semibold">Generated Output</h3>
              {aiResult ? (
                <div className="space-y-4">
                  <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-4 text-sm whitespace-pre-line text-zinc-200">
                    {aiResult.caption}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {aiResult.hashtags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full bg-pink-500/15 px-2.5 py-1 text-xs text-pink-300"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                  <div className="flex items-center justify-between pt-2">
                    <span className="text-xs text-zinc-500">
                      Provider: {aiResult.provider}
                    </span>
                    <button
                      onClick={() => {
                        setPostCaption(aiResult.caption);
                        setPostHashtags(aiResult.hashtags.join(" "));
                        setActiveTab("scheduler");
                        showToast("Copied to Post Scheduler!");
                      }}
                      className="rounded-lg bg-emerald-500/15 px-4 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/25"
                    >
                      Send to Scheduler →
                    </button>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-zinc-500">
                  Enter a topic and click Generate to create a caption paired with your
                  Auto-DM CTA keyword.
                </p>
              )}
            </div>
          </div>
        )}

        {/* TAB 5: SETUP & FREE HOSTING */}
        {activeTab === "settings" && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <form
              onSubmit={handleSaveSettings}
              className="space-y-4 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6"
            >
              <h2 className="text-lg font-semibold">Meta Instagram Graph API Config</h2>
              <p className="text-xs text-zinc-400">
                100% free official API. Requires a free Instagram Business or Creator
                account linked to a Facebook Page.
              </p>

              <label className="flex items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-950 p-3 text-sm">
                <input
                  type="checkbox"
                  checked={formDemoMode}
                  onChange={(e) => setFormDemoMode(e.target.checked)}
                  className="h-4 w-4 accent-pink-500"
                />
                <span>
                  Enable <strong>Demo Mode</strong> (safe sandbox; uncheck when ready to
                  send real DMs/posts)
                </span>
              </label>

              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-400">
                  Instagram Account ID
                </label>
                <input
                  type="text"
                  placeholder="17841400000000000"
                  value={formAccountId}
                  onChange={(e) => setFormAccountId(e.target.value)}
                  className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-white"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-400">
                  Long-Lived Access Token{" "}
                  {settings?.hasAccessToken && (
                    <span className="text-emerald-400">
                      (Saved: {settings.accessTokenPreview})
                    </span>
                  )}
                </label>
                <input
                  type="password"
                  placeholder="Paste new token to update..."
                  value={formAccessToken}
                  onChange={(e) => setFormAccessToken(e.target.value)}
                  className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-white"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-400">
                  Webhook Verify Token
                </label>
                <input
                  type="text"
                  value={formVerifyToken}
                  onChange={(e) => setFormVerifyToken(e.target.value)}
                  className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-white"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-400">
                  Meta App Secret (optional, verifies webhook signatures)
                </label>
                <input
                  type="password"
                  placeholder={settings?.hasAppSecret ? "Saved (enter to replace)" : "Optional"}
                  value={formAppSecret}
                  onChange={(e) => setFormAppSecret(e.target.value)}
                  className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-white"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-400">
                  Google Gemini API Key (optional free tier for AI captions)
                </label>
                <input
                  type="password"
                  placeholder={
                    settings?.hasGeminiApiKey ? "Saved (enter to replace)" : "Optional"
                  }
                  value={formGeminiKey}
                  onChange={(e) => setFormGeminiKey(e.target.value)}
                  className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-white"
                />
              </div>

              <button
                type="submit"
                className="w-full rounded-lg bg-gradient-to-r from-pink-500 to-purple-600 py-2.5 text-sm font-semibold text-white"
              >
                Save Configuration
              </button>
            </form>

            <div className="space-y-4 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6">
              <h2 className="text-lg font-semibold">100% Free Setup Checklist</h2>
              <ol className="list-inside list-decimal space-y-3 text-sm text-zinc-300">
                <li>
                  Switch your Instagram account to a free{" "}
                  <strong>Professional (Creator or Business)</strong> account in the
                  Instagram app.
                </li>
                <li>
                  Create a free app at{" "}
                  <span className="text-pink-400">developers.facebook.com</span> and add
                  the <strong>Instagram</strong> product.
                </li>
                <li>
                  Generate an access token with{" "}
                  <code className="rounded bg-zinc-800 px-1.5 py-0.5 text-xs">
                    instagram_basic
                  </code>
                  ,{" "}
                  <code className="rounded bg-zinc-800 px-1.5 py-0.5 text-xs">
                    instagram_manage_comments
                  </code>
                  ,{" "}
                  <code className="rounded bg-zinc-800 px-1.5 py-0.5 text-xs">
                    instagram_manage_messages
                  </code>
                  , and{" "}
                  <code className="rounded bg-zinc-800 px-1.5 py-0.5 text-xs">
                    instagram_content_publish
                  </code>
                  .
                </li>
                <li>
                  Deploy this app for free on <strong>Vercel</strong>,{" "}
                  <strong>Netlify</strong>, or run locally with{" "}
                  <strong>Cloudflare Tunnel</strong>, then set your Meta Webhook Callback
                  URL to:
                  <div className="mt-2 flex items-center justify-between rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 font-mono text-xs text-emerald-400">
                    <span>https://your-domain.com/api/webhook/instagram</span>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText("/api/webhook/instagram");
                        showToast("Copied webhook path!");
                      }}
                      className="text-zinc-400 hover:text-white"
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </li>
                <li>
                  For scheduled posts, use the included{" "}
                  <code className="rounded bg-zinc-800 px-1.5 py-0.5 text-xs">
                    .github/workflows/scheduler.yml
                  </code>{" "}
                  (100% free GitHub Actions cron) or run{" "}
                  <code className="rounded bg-zinc-800 px-1.5 py-0.5 text-xs">
                    npm run worker
                  </code>{" "}
                  locally.
                </li>
              </ol>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

function StatCard({
  title,
  value,
  subtitle,
  icon,
}: {
  title: string;
  value: string;
  subtitle: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-zinc-400">{title}</span>
        {icon}
      </div>
      <div className="mt-2 text-2xl font-bold tracking-tight text-white">{value}</div>
      <div className="mt-1 text-xs text-zinc-400">{subtitle}</div>
    </div>
  );
}

function StatusBadge({ status }: { status: ScheduledPost["status"] }) {
  const styles: Record<ScheduledPost["status"], string> = {
    scheduled: "bg-amber-500/15 text-amber-300",
    published: "bg-emerald-500/15 text-emerald-300",
    failed: "bg-red-500/15 text-red-300",
    draft: "bg-zinc-700/50 text-zinc-300",
  };
  return (
    <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${styles[status]}`}>
      {status}
    </span>
  );
}
