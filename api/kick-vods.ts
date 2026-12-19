import { normalizeKickVideos } from './_kick';

const USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

function json(body: unknown, status: number, cacheControl: string) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': cacheControl },
  });
}

/**
 * GET /api/kick-vods
 * Recent Kick VODs for KICK_CHANNEL_SLUG (default "xnsrrsnx").
 * Kick has no official VOD API, so this reads the same JSON its website uses. Kick can
 * block server-side requests at any time; the site treats that as "no Kick VODs".
 */
export async function GET(): Promise<Response> {
  const slug = (process.env.KICK_CHANNEL_SLUG || 'xnsrrsnx').toLowerCase().replace(/[^a-z0-9_-]/g, '');

  try {
    const res = await fetch(`https://kick.com/api/v2/channels/${slug}/videos`, {
      headers: {
        Accept: 'application/json',
        'Accept-Language': 'en-US,en;q=0.9',
        Referer: `https://kick.com/${slug}/videos`,
        'User-Agent': USER_AGENT,
      },
      signal: AbortSignal.timeout(8000),
    });

    if (!res.ok) {
      return json({ vods: [], error: `Kick responded with ${res.status}` }, 502, 'public, s-maxage=60');
    }

    const vods = normalizeKickVideos(await res.json(), slug);
    return json({ vods }, 200, 'public, s-maxage=300, stale-while-revalidate=600');
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return json({ vods: [], error: `Could not read Kick: ${message}` }, 502, 'public, s-maxage=60');
  }
}
