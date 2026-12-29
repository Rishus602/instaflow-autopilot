/**
 * Free 9:16 Vertical Motion Video Fetcher using Pexels Video API ($0/month).
 * Get a free API key at: https://www.pexels.com/api/
 */
export async function fetchVerticalMotionVideo(
  query: string,
  apiKey?: string
): Promise<string | null> {
  if (!apiKey) return null;

  try {
    const url = `https://api.pexels.com/videos/search?query=${encodeURIComponent(
      query
    )}&orientation=portrait&size=medium&per_page=5`;

    const res = await fetch(url, {
      headers: { Authorization: apiKey },
    });
    if (!res.ok) return null;

    const data = (await res.json()) as {
      videos?: Array<{
        video_files?: Array<{
          link: string;
          file_type: string;
          width: number;
          height: number;
        }>;
      }>;
    };

    for (const video of data.videos || []) {
      // Prefer portrait MP4 (height > width) around 720p-1080p
      const mp4 = (video.video_files || []).find(
        (f) =>
          f.file_type === "video/mp4" &&
          f.height >= f.width &&
          f.width >= 540
      );
      if (mp4?.link) return mp4.link;
    }
    return null;
  } catch {
    return null;
  }
}
