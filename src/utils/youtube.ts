export interface ParsedYoutubeUrl {
  videoId: string;
  embedUrl: string;
  watchUrl: string;
  thumbnailUrl: string;
}

/**
 * Extracts a YouTube 11-char video ID from watch, youtu.be, shorts, embed,
 * or raw ID inputs so admins can paste any YouTube link effortlessly.
 */
export function parseYoutubeUrl(input: string): ParsedYoutubeUrl | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  let videoId = '';

  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
    videoId = trimmed;
  } else {
    try {
      const normalized = trimmed.startsWith('http') ? trimmed : `https://${trimmed}`;
      const url = new URL(normalized);
      const host = url.hostname.replace(/^www\./, '').toLowerCase();

      if (host === 'youtu.be') {
        videoId = url.pathname.split('/').filter(Boolean)[0] || '';
      } else if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
        const vParam = url.searchParams.get('v');
        if (vParam) {
          videoId = vParam;
        } else {
          const parts = url.pathname.split('/').filter(Boolean);
          if (parts[0] === 'embed' || parts[0] === 'shorts' || parts[0] === 'live') {
            videoId = parts[1] || '';
          }
        }
      }
    } catch {
      return null;
    }
  }

  if (!/^[a-zA-Z0-9_-]{11}$/.test(videoId)) {
    return null;
  }

  return {
    videoId,
    embedUrl: `https://www.youtube-nocookie.com/embed/${videoId}?rel=0&modestbranding=1`,
    watchUrl: `https://www.youtube.com/watch?v=${videoId}`,
    thumbnailUrl: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
  };
}
