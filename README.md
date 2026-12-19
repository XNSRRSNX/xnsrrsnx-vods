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
