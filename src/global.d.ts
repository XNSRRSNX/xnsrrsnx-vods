declare module '*.jpg' {
  const src: string;
  export default src;
}
declare module '*.jpeg' {
  const src: string;
  export default src;
}
declare module '*.png' {
  const src: string;
  export default src;
}
declare module '*.svg' {
  const src: string;
  export default src;
}
declare module '*.avif' {
  const src: string;
  export default src;
}
declare module '*.gif' {
  const src: string;
  export default src;
}
declare module '*.module.css' {
  const classes: { [key: string]: string };
  export default classes;
}
declare module '*.module.scss' {
  const classes: { [key: string]: string };
  export default classes;
}
declare module '*.css';

declare module 'lucide-react/dist/esm/icons/*.mjs' {
  import { FC, SVGProps } from 'react';
  interface LucideProps extends SVGProps<SVGSVGElement> {
    size?: number;
  }
  const Icon: FC<LucideProps>;
  export default Icon;
}

declare const __GIT_HASH__: string;

interface ViteEnv {
  VITE_CHANNEL: string;
  VITE_GITHUB: string;
  /** Optional. Deployed URL (no trailing slash), used for share previews. */
  VITE_DOMAIN?: string;
  VITE_TWITCH_URL: string;
  VITE_KICK_URL: string;
  VITE_YOUTUBE_URL: string;
  VITE_YOUTUBE_API_KEY: string;
  VITE_YOUTUBE_PLAYLIST_ID: string;
}

interface ImportMeta {
  env: ViteEnv;
}

interface ImportMeta {
  readonly env: ViteEnv;
}

interface Window {
  __GIT_HASH__: string;
}
