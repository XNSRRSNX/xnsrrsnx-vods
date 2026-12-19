import { normalizeTwitchVideos } from './_twitch';

const TOKEN_URL = 'https://id.twitch.tv/oauth2/token';
const HELIX = 'https://api.twitch.tv/helix';

// Kept between requests while a serverless instance stays warm.
let cachedToken: { value: string; expiresAt: number } | null = null;
const userIdCache = new Map<string, string>();

function json(body: unknown, status: number, cacheControl: string) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': cacheControl },
  });
}

async function getAppToken(clientId: string, clientSecret: string, forceRefresh = false): Promise<string> {
  // Refresh a minute early so a token never expires mid-request.
  if (!forceRefresh && cachedToken && cachedToken.expiresAt - 60_000 > Date.now()) return cachedToken.value;

  const res = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ client_id: clientId, client_secret: clientSecret, grant_type: 'client_credentials' }),
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`Twitch token request failed (${res.status})`);

  const body = (await res.json()) as { access_token?: string; expires_in?: number };
  if (!body.access_token) throw new Error('Twitch token response had no access_token');

  cachedToken = { value: body.access_token, expiresAt: Date.now() + (body.expires_in ?? 3600) * 1000 };
  return cachedToken.value;
}

class UnauthorizedError extends Error {}

async function helix(path: string, token: string, clientId: string): Promise<unknown> {
  const res = await fetch(`${HELIX}${path}`, {
    headers: { Authorization: `Bearer ${token}`, 'Client-Id': clientId },
    signal: AbortSignal.timeout(8000),
  });
  if (res.status === 401) throw new UnauthorizedError('Twitch rejected the access token');
  if (!res.ok) throw new Error(`Twitch API responded with ${res.status}`);
  return res.json();
}

async function fetchVods(login: string, clientId: string, clientSecret: string, token: string) {
  let userId = userIdCache.get(login);
  if (!userId) {
    const users = (await helix(`/users?login=${encodeURIComponent(login)}`, token, clientId)) as {
      data?: { id?: string }[];
    };
    userId = users.data?.[0]?.id;
    if (!userId) throw new Error(`Twitch channel "${login}" was not found`);
    userIdCache.set(login, userId);
  }

  const videos = await helix(`/videos?user_id=${userId}&type=archive&first=100`, token, clientId);
  return normalizeTwitchVideos(videos);
}

/**
 * GET /api/twitch-vods
 * Published past broadcasts (archives) for TWITCH_CHANNEL_LOGIN (default "xnsrrsnx"),
 * from the official Twitch Helix API with an app access token.
 * Needs TWITCH_CLIENT_ID and TWITCH_CLIENT_SECRET. Without them it returns an empty list.
 */
export async function GET(): Promise<Response> {
  const clientId = process.env.TWITCH_CLIENT_ID;
  const clientSecret = process.env.TWITCH_CLIENT_SECRET;
  const login = (process.env.TWITCH_CHANNEL_LOGIN || 'xnsrrsnx').toLowerCase().replace(/[^a-z0-9_]/g, '');

  if (!clientId || !clientSecret) {
    return json({ vods: [], configured: false }, 200, 'public, s-maxage=60');
  }

  try {
    let vods;
    try {
      vods = await fetchVods(login, clientId, clientSecret, await getAppToken(clientId, clientSecret));
    } catch (err) {
      if (!(err instanceof UnauthorizedError)) throw err;
      // Token was revoked or expired early: get a fresh one and try once more.
      vods = await fetchVods(login, clientId, clientSecret, await getAppToken(clientId, clientSecret, true));
    }
    return json({ vods }, 200, 'public, s-maxage=300, stale-while-revalidate=600');
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return json({ vods: [], error: message }, 502, 'public, s-maxage=60');
  }
}
