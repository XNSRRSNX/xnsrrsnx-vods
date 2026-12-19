# XNSRRSNX VODs

Watch XNSRRSNX stream VODs, pulled straight from a YouTube playlist.

## Setup

1. Create a YouTube Data API v3 key in the [Google Cloud Console](https://console.cloud.google.com/apis/library/youtube.googleapis.com).
   Restrict it to your site's domain (HTTP referrers) and to the YouTube Data API v3 only, because Vite apps ship the key to the browser.
2. Find your playlist ID (the `list=` part of the playlist URL, starts with `PL`). The playlist must be **public or unlisted**.
3. Create `.env.local` (git-ignored):

   ```
   VITE_YOUTUBE_API_KEY=your-key
   VITE_YOUTUBE_PLAYLIST_ID=PLxxxxxxxxxxxx
   ```

4. Check the channel name and social links in `.env`.

## Available Scripts

- `npm run dev` - development server on [http://localhost:3000](http://localhost:3000)
- `npm run build` - production build into `dist/`
- `npm run preview` - preview the production build
- `npm run lint` - run ESLint

## Kick VODs (optional)

`api/kick-vods.ts` is a Vercel serverless function that fetches your recent Kick VODs (about the 30 most recent) and the site merges them with the YouTube playlist, each card showing a Kick or YouTube badge. Kick VODs open on kick.com.

- Set `KICK_CHANNEL_SLUG` in the Vercel project's Environment Variables if your Kick username is not `xnsrrsnx`.
- Kick has no official VOD API, so this uses the same JSON as kick.com. Kick can block server requests at any time; if it does, the site simply shows YouTube VODs only.
- Vite's dev server does not run `/api`. Use `npx vercel dev` to test Kick locally.

## Twitch VODs (optional)

`api/twitch-vods.ts` uses the official Twitch Helix API to fetch your published past broadcasts (`type=archive`, up to 100). They are merged with YouTube and Kick, and Twitch cards get a purple badge and open on twitch.tv in a new tab (no embed, so there are no `parent` domain errors).

1. Register an app at [dev.twitch.tv/console](https://dev.twitch.tv/console) (any OAuth redirect URL, e.g. `http://localhost`, category "Website Integration").
2. In the Vercel project's Environment Variables set `TWITCH_CLIENT_ID` and `TWITCH_CLIENT_SECRET`. Never prefix them with `VITE_`, or the secret would ship to the browser.
3. Optional: `TWITCH_CHANNEL_LOGIN` if your login is not `xnsrrsnx`.

Twitch only keeps archives for a limited time (7 days for regular accounts, 60 days for Partners and Prime users), so older streams will not appear. If Twitch or Kick is down or not configured, the other sources still load.

## How it works

`src/utils/youtube-client.ts` reads the whole playlist (`playlistItems.list`, then `videos.list` for duration, stream date and embeddable status), caches it in `localStorage` for 10 minutes, and the list page filters, searches and paginates it in the browser. Watch pages embed the video with the YouTube player.

The list costs roughly 2 quota units per 50 videos per refresh, well inside the free daily quota of 10,000.

## Tech Stack

- React 19
- Vite
- Tailwind CSS
- TanStack Query

## License

Twemoji graphics made by Twitter and other contributors [Licensed under CC-BY 4.0](https://creativecommons.org/licenses/by/4.0)
