export function extractPlaylistId(url: string): string | null {
  const trimmed = url.trim();
  try {
    const u = new URL(trimmed);
    const list = u.searchParams.get('list');
    if (list) return list;
  } catch {
    // not a URL — fall through to the raw-ID check
  }
  // Accept raw playlist ID
  if (/^[A-Za-z0-9_-]{10,}$/.test(trimmed)) return trimmed;
  return null;
}

export function getThumbnail(videoId: string): string {
  return `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`;
}

export async function fetchVideoMeta(videoId: string): Promise<{ title: string; author: string } | null> {
  try {
    const res = await fetch(
      `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${videoId}&format=json`
    );
    if (!res.ok) return null;
    const { title, author_name } = await res.json();
    return { title, author: author_name };
  } catch {
    return null;
  }
}

export async function fetchPlaylistMeta(
  playlistId: string
): Promise<{ title: string; author: string } | null> {
  try {
    const target = encodeURIComponent(`https://www.youtube.com/playlist?list=${playlistId}`);
    const res = await fetch(`https://www.youtube.com/oembed?url=${target}&format=json`);
    if (!res.ok) return null;
    const { title, author_name } = await res.json();
    return { title, author: author_name };
  } catch {
    return null;
  }
}

export interface FullPlaylist {
  ids: string[];
  meta: Record<string, { title: string; author: string }>;
}

// Full playlist (past the IFrame player's 200-item cap) with every title,
// via /api/playlist. Null when the endpoint is unavailable, so callers can fall back.
export async function fetchPlaylist(playlistId: string): Promise<FullPlaylist | null> {
  try {
    const res = await fetch(`/api/playlist?id=${encodeURIComponent(playlistId)}`);
    if (!res.ok) return null;
    const { ids, meta } = await res.json();
    if (!Array.isArray(ids) || ids.length === 0) return null;
    return { ids, meta: meta && typeof meta === 'object' ? meta : {} };
  } catch {
    return null;
  }
}

export function shuffleArray<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function formatTime(seconds: number): string {
  const s = Math.floor(seconds);
  const m = Math.floor(s / 60);
  const h = Math.floor(m / 60);
  const ss = String(s % 60).padStart(2, '0');
  const mm = String(m % 60).padStart(2, '0');
  if (h > 0) return `${h}:${mm}:${ss}`;
  return `${mm}:${ss}`;
}
