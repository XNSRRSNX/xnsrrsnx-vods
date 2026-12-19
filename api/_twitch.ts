export interface TwitchVod {
  id: string;
  title: string;
  /** ISO 8601, when the stream started */
  created_at: string;
  /** Seconds */
  duration: number;
  thumbnail_url: string | null;
  url: string;
}

interface HelixVideo {
  id?: string;
  title?: string;
  created_at?: string;
  thumbnail_url?: string;
  duration?: string;
  type?: string;
}

/** Parses Twitch durations such as "3h8m33s", "45m" or "12s" into seconds. */
export function parseTwitchDuration(value: string | undefined): number {
  if (!value) return 0;
  const match = value.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/);
  if (!match) return 0;
  const [, h = '0', m = '0', s = '0'] = match;
  return Number(h) * 3600 + Number(m) * 60 + Number(s);
}

/** Flattens a Helix /videos response into the shape the site expects. Newest first. */
export function normalizeTwitchVideos(payload: unknown): TwitchVod[] {
  const data = (payload as { data?: unknown } | null)?.data;
  if (!Array.isArray(data)) return [];

  const vods: TwitchVod[] = [];
  for (const raw of data as HelixVideo[]) {
    if (!raw?.id || !raw.created_at || Number.isNaN(new Date(raw.created_at).getTime())) continue;
    if (raw.type && raw.type !== 'archive') continue;

    vods.push({
      id: raw.id,
      title: raw.title?.trim() || 'Untitled stream',
      created_at: new Date(raw.created_at).toISOString(),
      duration: parseTwitchDuration(raw.duration),
      thumbnail_url: raw.thumbnail_url
        ? raw.thumbnail_url.replace('%{width}', '640').replace('%{height}', '360')
        : null,
      url: `https://www.twitch.tv/videos/${raw.id}`,
    });
  }

  return vods.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
}
