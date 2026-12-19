import { motion } from 'framer-motion';
import { Play } from 'lucide-react';
import { Link } from 'react-router-dom';
import { KickIcon, TwitchIcon, YouTubeIcon } from '../assets/icons';
import CustomWidthTooltip from '../utils/CustomToolTip';
import { toHHMMSS } from '../utils/helpers';
import type { VodData } from '../utils/youtube-client';

interface VodLinkProps {
  vod: VodData;
  className?: string;
  'aria-label'?: string;
  children: React.ReactNode;
}

/** YouTube VODs play on our watch page; Kick and Twitch VODs open on their own sites in a new tab. */
function VodLink({ vod, children, ...props }: VodLinkProps) {
  if (vod.source !== 'youtube') {
    return (
      <a href={vod.url} target="_blank" rel="noopener noreferrer" {...props}>
        {children}
      </a>
    );
  }
  return (
    <Link to={vod.url} {...props}>
      {children}
    </Link>
  );
}

const BADGES = {
  youtube: {
    label: 'YouTube',
    title: 'YouTube VOD',
    className: 'bg-black/60 backdrop-blur-sm',
    icon: <YouTubeIcon width={12} height={12} className="text-[#ff0033]" />,
  },
  kick: {
    label: 'Kick',
    title: 'Kick VOD',
    className: 'bg-black/60 backdrop-blur-sm',
    icon: <KickIcon width={12} height={12} className="text-[#53fc18]" />,
  },
  twitch: {
    label: 'Twitch',
    title: 'Twitch VOD',
    className: 'bg-[#9146FF]',
    icon: <TwitchIcon width={12} height={12} className="text-white" />,
  },
} as const;

function SourceBadge({ source }: { source: VodData['source'] }) {
  const badge = BADGES[source];
  return (
    <span
      className={`inline-flex items-center gap-1 rounded px-1.5 py-1 text-[10px] font-semibold text-white ${badge.className}`}
      title={badge.title}
    >
      {badge.icon}
      {badge.label}
    </span>
  );
}

interface VodProps {
  vod: VodData;
  priority?: boolean;
}

const DATE_FORMATTER = new Intl.DateTimeFormat('en-US', {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
});

const cardHoverVariants = {
  initial: { scale: 1 },
  whileHover: { scale: 1.02, transition: { duration: 0.2, ease: [0.25, 0.4, 0.25, 1] as const } },
  whileTap: { scale: 0.98 },
};

export default function Vod({ vod, priority }: VodProps) {
  return (
    <div className="mb-2 block w-full min-w-0">
      <div className="overflow-visible rounded-md border border-transparent bg-[#16161e]/80 p-3 transition-all hover:border-[#222230] hover:bg-[#16161e]">
        <motion.div
          className="group relative flex aspect-video w-full overflow-hidden bg-primary shadow-[0_8px_20px_rgba(59,130,246,0)]"
          variants={cardHoverVariants}
          initial="initial"
          whileHover="whileHover"
          whileTap="whileTap"
        >
          <motion.div
            className="absolute inset-0 overflow-hidden rounded-md bg-[#222230]"
            whileHover={{ x: -6, y: -6 }}
          >
            <VodLink vod={vod} className="absolute inset-0 block" aria-label={`Watch ${vod.title}`}>
              {vod.thumbnail_url ? (
                <img
                  className="thumbnail h-full w-full object-cover"
                  alt=""
                  src={vod.thumbnail_url}
                  width={640}
                  height={360}
                  loading={priority ? 'eager' : 'lazy'}
                  fetchPriority={priority ? 'high' : 'auto'}
                  decoding="async"
                />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center text-sm text-[#9ca3af]">?</div>
              )}
            </VodLink>
            {vod.is_live && (
              <div className="absolute top-2 left-2 z-10">
                <span className="inline-flex items-center gap-1.5 rounded bg-[#E40005]/90 px-2 py-0.5 text-[10px] font-bold text-white">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />
                  LIVE
                </span>
              </div>
            )}
            <div className="pointer-events-none absolute top-2 right-2 z-10">
              <SourceBadge source={vod.source} />
            </div>
            <div className="pointer-events-none absolute bottom-0 left-0">
              <span className="bg-black/60 p-1.5 text-xs text-white">
                {DATE_FORMATTER.format(new Date(vod.created_at)).replace(',', '')}
              </span>
            </div>
            <div className="pointer-events-none absolute right-0 bottom-0">
              <span className="bg-black/60 p-1.5 text-xs text-white">{toHHMMSS(vod.duration)}</span>
            </div>
          </motion.div>
        </motion.div>
        <div className="mt-2.5 mb-1 flex items-center gap-2.5 px-0.5">
          <div className="flex min-w-0 flex-1 flex-col justify-center">
            <div className="w-full min-w-0">
              <VodLink vod={vod} className="inline-flex max-w-full min-w-0 no-underline">
                <CustomWidthTooltip title={vod.title}>
                  <span className="truncate text-sm font-medium text-[#f0f0f5] transition-colors hover:text-primary">
                    {vod.title}
                  </span>
                </CustomWidthTooltip>
              </VodLink>
            </div>

            <div className="mt-1.5 flex flex-nowrap items-center gap-1.5">
              <div className="ml-auto">
                <VodLink
                  vod={vod}
                  className="border border-primary text-primary font-semibold flex items-center gap-1 px-3 py-1 rounded hover:bg-primary/10 transition-colors cursor-pointer"
                >
                  <Play size={16} /> Watch
                </VodLink>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
