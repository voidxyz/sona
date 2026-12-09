// Returns every video ID in a YouTube playlist.
// The IFrame player's getPlaylist() stops at 200 items, so the full list
// comes from the YouTube Data API (playlistItems.list, 50 per page).
// The key stays server-side: set YOUTUBE_API_KEY in the Vercel project.

const MAX_PAGES = 100; // 5,000 videos, the YouTube playlist maximum

interface PlaylistItemsPage {
  nextPageToken?: string;
  items?: {
    contentDetails?: { videoId?: string };
    status?: { privacyStatus?: string };
  }[];
  error?: { message?: string };
}

function json(body: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', ...headers },
  });
}

export async function GET(request: Request): Promise<Response> {
  const id = new URL(request.url).searchParams.get('id') ?? '';
  if (!/^[A-Za-z0-9_-]{10,64}$/.test(id)) return json({ error: 'Invalid playlist id' }, 400);

  const key = process.env.YOUTUBE_API_KEY;
  if (!key) return json({ error: 'YOUTUBE_API_KEY is not set' }, 503);

  const ids: string[] = [];
  let pageToken = '';
  for (let page = 0; page < MAX_PAGES; page++) {
    const url = new URL('https://www.googleapis.com/youtube/v3/playlistItems');
    url.searchParams.set('part', 'contentDetails,status');
    url.searchParams.set('maxResults', '50');
    url.searchParams.set('playlistId', id);
    url.searchParams.set('key', key);
    if (pageToken) url.searchParams.set('pageToken', pageToken);

    const res = await fetch(url);
    const data = (await res.json().catch(() => ({}))) as PlaylistItemsPage;
    if (!res.ok) {
      return json({ error: data.error?.message ?? `YouTube API error ${res.status}` },
        res.status === 404 ? 404 : 502);
    }
    for (const item of data.items ?? []) {
      const videoId = item.contentDetails?.videoId;
      const privacy = item.status?.privacyStatus;
      // Private and deleted videos can't play in the embed
      if (videoId && privacy !== 'private' && privacy !== 'privacyStatusUnspecified') {
        ids.push(videoId);
      }
    }
    if (!data.nextPageToken) break;
    pageToken = data.nextPageToken;
  }

  return json({ ids }, 200, { 'Cache-Control': 'public, s-maxage=600, stale-while-revalidate=3600' });
}
