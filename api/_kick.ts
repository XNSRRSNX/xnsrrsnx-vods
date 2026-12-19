export interface KickVod {
  id: string;
  title: string;
  /** ISO 8601 */
  created_at: string;
  /** Seconds */
  duration: number;
  thumbnail_url: string | null;
  url: string;
}

type Json = Record<string, unknown>;

const obj = (v: unknown): Json => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Json) : {});
const str = (v: unknown): string | null => (typeof v === 'string' && v.trim() ? v : null);
const num = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null);

/** Kick sometimes sends "2026-08-29 00:54:33" (UTC, no zone); make it a real ISO string. */
function toIso(value: string | null): string | null {
  if (!value) return null;
  const normalized = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(value) ? `${value.replace(' ', 'T')}Z` : value;
  const time = new Date(normalized).getTime();
  return Number.isNaN(time) ? null : new Date(time).toISOString();
}

function pickThumbnail(...candidates: unknown[]): string | null {
  for (const c of candidates) {
    const direct = str(c);
    if (direct) return direct;
    const nested = obj(c);
    const url = str(nested.src) ?? str(nested.url);
    if (url) return url;
  }
  return null;
}

/**
 * Turns the (unofficial, shape-shifting) Kick videos payload into a flat list.
 * Anything without an id or a usable date is skipped rather than guessed.
 */
export function normalizeKickVideos(payload: unknown, slug: string): KickVod[] {
  const root = obj(payload);
  const items: unknown[] = Array.isArray(payload) ? payload : Array.isArray(root.data) ? (root.data as unknown[]) : [];

  const vods: KickVod[] = [];
  for (const raw of items) {
    const item = obj(raw);
    const live = obj(item.livestream);
    const video = obj(item.video);

    // A broadcast that is still running is not a finished VOD yet.
    if (live.is_live === true) continue;

    const id = str(video.uuid) ?? str(item.uuid);
    const createdAt = toIso(
      str(live.start_time) ?? str(live.created_at) ?? str(item.start_time) ?? str(item.created_at)
    );
    if (!id || !createdAt) continue;

    const durationMs = num(live.duration) ?? num(item.duration) ?? num(video.duration) ?? 0;

    vods.push({
      id,
      title: str(live.session_title) ?? str(item.session_title) ?? str(item.title) ?? 'Untitled stream',
      created_at: createdAt,
      duration: Math.round(durationMs / 1000),
      thumbnail_url: pickThumbnail(live.thumbnail, item.thumbnail, item.thumb),
      url: `https://kick.com/${slug}/videos/${id}`,
    });
  }

  return vods.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
}
