import { NextRequest, NextResponse } from "next/server";
import { publishInstagramPost } from "@/lib/instagram-api";
import { appendLog, deletePost, getPosts, readDb, savePost } from "@/lib/store";
import type { MediaType, PostStatus, ScheduledPost } from "@/lib/types";

export async function GET() {
  return NextResponse.json({ posts: getPosts() });
}

export async function POST(req: NextRequest) {
  const body = (await req.json()) as Partial<ScheduledPost> & {
    hashtagsInput?: string;
  };

  if (!body.mediaUrl || !body.caption) {
    return NextResponse.json(
      { error: "Media URL and caption are required." },
      { status: 400 }
    );
  }

  const hashtags = Array.isArray(body.hashtags)
    ? body.hashtags
    : (body.hashtagsInput || "")
        .split(/[\s,]+/)
        .map((h) => h.trim())
        .filter(Boolean)
        .map((h) => (h.startsWith("#") ? h : `#${h}`));

  const post: ScheduledPost = {
    id: body.id || `post_${Date.now()}`,
    mediaType: (body.mediaType as MediaType) || "IMAGE",
    mediaUrl: body.mediaUrl.trim(),
    carouselUrls: body.carouselUrls,
    caption: body.caption.trim(),
    hashtags,
    scheduledFor: body.scheduledFor || new Date().toISOString(),
    status: (body.status as PostStatus) || "scheduled",
    createdAt: body.createdAt || new Date().toISOString(),
  };

  const saved = savePost(post);
  return NextResponse.json({ post: saved });
}

/**
 * Publish a post immediately (either via Graph API or Demo Mode simulation)
 */
export async function PATCH(req: NextRequest) {
  const body = (await req.json()) as {
    id?: string;
    action?: "publish_now" | "update_media_url";
    mediaUrl?: string;
  };
  if (!body.id) {
    return NextResponse.json({ error: "Missing post id" }, { status: 400 });
  }

  const post = getPosts().find((p) => p.id === body.id);
  if (!post) {
    return NextResponse.json({ error: "Post not found" }, { status: 404 });
  }

  if (body.action === "update_media_url" && body.mediaUrl) {
    const updated = savePost({
      ...post,
      mediaUrl: body.mediaUrl.trim(),
    });
    return NextResponse.json({ post: updated });
  }

  const { settings } = readDb();
  const fullCaption = [post.caption, post.hashtags.join(" ")].filter(Boolean).join("\n\n");

  if (settings.demoMode || !settings.accessToken || !settings.accountId) {
    const updated = savePost({
      ...post,
      status: "published",
      igMediaId: `demo_ig_${Date.now()}`,
      publishedAt: new Date().toISOString(),
      error: undefined,
    });
    appendLog({
      type: "post_published",
      message: `[Demo Mode] Published ${post.mediaType} post: "${post.caption.slice(0, 50)}..."`,
    });
    return NextResponse.json({ post: updated, simulated: true });
  }

  try {
    const result = await publishInstagramPost(
      { accountId: settings.accountId, accessToken: settings.accessToken },
      {
        mediaType: post.mediaType,
        mediaUrl: post.mediaUrl,
        carouselUrls: post.carouselUrls,
        caption: fullCaption,
      }
    );

    const updated = savePost({
      ...post,
      status: "published",
      igMediaId: result.id,
      publishedAt: new Date().toISOString(),
      error: undefined,
    });
    appendLog({
      type: "post_published",
      message: `Published ${post.mediaType} to Instagram (ID: ${result.id})`,
    });
    return NextResponse.json({ post: updated, simulated: false });
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : "Failed to publish";
    const updated = savePost({
      ...post,
      status: "failed",
      error: errorMsg,
    });
    appendLog({
      type: "error",
      message: `Post publish failed: ${errorMsg}`,
    });
    return NextResponse.json({ error: errorMsg, post: updated }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing id" }, { status: 400 });
  }
  const removed = deletePost(id);
  return NextResponse.json({ ok: removed });
}
