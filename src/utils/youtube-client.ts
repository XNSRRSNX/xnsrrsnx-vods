const API_BASE = 'https://www.googleapis.com/youtube/v3';
const API_KEY = import.meta.env.VITE_YOUTUBE_API_KEY;
const PLAYLIST_ID = import.meta.env.VITE_YOUTUBE_PLAYLIST_ID;

const CACHE_KEY = `vods:v1:${PLAYLIST_ID}`;
const CACHE_TTL_MS = 10 * 60 * 1000;
const MAX_PLAYLIST_PAGES = 100; // 5,000 videos

export interface VodData {
  id: string;
  title: string;
  /** When the stream started (falls back to the upload date). ISO string. */
  created_at: string;
  /** Length in seconds. */
  duration: number;
  thumbnail_url: string | null;
  is_live: boolean;
  embeddable: boolean;
}

/* ---------- YouTube API response shapes (only what we read) ---------- */

interface Thumbnail {
  url: string;
}

interface PlaylistItemsResponse {
  items?: { contentDetails?: { videoId?: string } }[];
  nextPageToken?: string;
}

interface VideoResource {
  id: string;
  snippet: {
    title: string;
    publishedAt: string;
    liveBroadcastContent?: 'none' | 'live' | 'upcoming';
    thumbnails?: Partial<Record<'maxres' | 'standard' | 'high' | 'medium' | 'default', Thumbnail>>;
  };
  contentDetails?: { duration?: string };
  liveStreamingDetails?: { actualStartTime?: string };
  status?: { embeddable?: boolean };
}

interface VideosResponse {
  items?: VideoResource[];
}

/* ---------- helpers ---------- */

/** Parses an ISO 8601 duration such as PT3H12M5S into seconds. */
export function parseIsoDuration(iso: string | undefined): number {
  if (!iso) return 0;
  const match = iso.match(/^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?$/);
  if (!match) return 0;
  const [, d = '0', h = '0', m = '0', s = '0'] = match;
  return Number(d) * 86400 + Number(h) * 3600 + Number(m) * 60 + Number(s);
}

async function youtubeGet<T>(endpoint: string, params: Record<string, string>, signal?: AbortSignal): Promise<T> {
  const query = new URLSearchParams({ ...params, key: API_KEY });
  const res = await fetch(`${API_BASE}/${endpoint}?${query}`, { signal });

  if (!res.ok) {
    let reason = res.statusText;
    try {
      const body = await res.json();
      reason = body?.error?.message || reason;
    } catch {
      // response had no JSON body
    }
    throw new Error(`YouTube API error (${res.status}): ${reason}`);
  }

  return res.json() as Promise<T>;
}

function toVod(video: VideoResource): VodData | null {
  // Scheduled streams that have not started yet are not watchable VODs.
  if (video.snippet.liveBroadcastContent === 'upcoming') return null;

  const thumbs = video.snippet.thumbnails ?? {};
  const thumbnail =
    thumbs.maxres?.url ?? thumbs.standard?.url ?? thumbs.high?.url ?? thumbs.medium?.url ?? thumbs.default?.url ?? null;

  return {
    id: video.id,
    title: video.snippet.title,
    created_at: video.liveStreamingDetails?.actualStartTime ?? video.snippet.publishedAt,
    duration: parseIsoDuration(video.contentDetails?.duration),
    thumbnail_url: thumbnail,
    is_live: video.snippet.liveBroadcastContent === 'live',
    embeddable: video.status?.embeddable !== false,
  };
}

async function fetchVideos(ids: string[], signal?: AbortSignal): Promise<VodData[]> {
  const chunks: string[][] = [];
  for (let i = 0; i < ids.length; i += 50) chunks.push(ids.slice(i, i + 50));

  const responses = await Promise.all(
    chunks.map((chunk) =>
      youtubeGet<VideosResponse>(
        'videos',
        { part: 'snippet,contentDetails,liveStreamingDetails,status', id: chunk.join(','), maxResults: '50' },
        signal
      )
    )
  );

  // Private and deleted videos are simply not returned by videos.list.
  return responses.flatMap((r) => r.items ?? []).flatMap((v) => toVod(v) ?? []);
}

async function fetchPlaylistVideoIds(signal?: AbortSignal): Promise<string[]> {
  const ids: string[] = [];
  let pageToken: string | undefined;

  for (let page = 0; page < MAX_PLAYLIST_PAGES; page++) {
    const res = await youtubeGet<PlaylistItemsResponse>(
      'playlistItems',
      {
        part: 'contentDetails',
        playlistId: PLAYLIST_ID,
        maxResults: '50',
        ...(pageToken ? { pageToken } : {}),
      },
      signal
    );

    for (const item of res.items ?? []) {
      if (item.contentDetails?.videoId) ids.push(item.contentDetails.videoId);
    }

    pageToken = res.nextPageToken;
    if (!pageToken) break;
  }

  return ids;
}

/* ---------- small localStorage cache to save API quota ---------- */

function readCache(): VodData[] | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { ts: number; data: VodData[] };
    if (Date.now() - parsed.ts > CACHE_TTL_MS) return null;
    return parsed.data;
  } catch {
    return null;
  }
}

function writeCache(data: VodData[]) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), data }));
  } catch {
    // storage full or unavailable - not critical
  }
}

/* ---------- public API ---------- */

/** Every public, watchable video in the playlist, newest first. */
export async function listVods(signal?: AbortSignal): Promise<VodData[]> {
  const cached = readCache();
  if (cached) return cached;

  const ids = await fetchPlaylistVideoIds(signal);
  const vods = await fetchVideos(ids, signal);
  vods.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

  writeCache(vods);
  return vods;
}

/** One VOD by video id, or null when it is not in the playlist. */
export async function getVod(videoId: string, signal?: AbortSignal): Promise<VodData | null> {
  const cached = readCache()?.find((v) => v.id === videoId);
  if (cached) return cached;

  // Only serve videos that belong to the configured playlist.
  const [membership, videos] = await Promise.all([
    youtubeGet<PlaylistItemsResponse>(
      'playlistItems',
      { part: 'contentDetails', playlistId: PLAYLIST_ID, videoId, maxResults: '1' },
      signal
    ),
    fetchVideos([videoId], signal),
  ]);

  if (!membership.items?.length) return null;
  return videos[0] ?? null;
}
