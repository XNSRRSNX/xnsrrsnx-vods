import { ArrowLeft, ExternalLink } from 'lucide-react';
import { useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import SimpleBar from 'simplebar-react';
import { CHANNEL } from '../config';
import Footer from '../utils/Footer';
import { toHHMMSS } from '../utils/helpers';
import Loading from '../utils/Loading';
import { useVod } from '../utils/useVods';

const DATE_FORMATTER = new Intl.DateTimeFormat('en-US', {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
});

export default function Watch() {
  const { videoId = '' } = useParams();
  const navigate = useNavigate();
  const { data: vod, isLoading, error } = useVod(videoId);

  useEffect(() => {
    document.title = vod ? `${vod.title} - ${CHANNEL}` : CHANNEL;
    return () => {
      document.title = CHANNEL;
    };
  }, [vod]);

  // Go back to the exact list (page, filters, scroll) when we came from it.
  const goBack = () => {
    if (window.history.state?.idx > 0) navigate(-1);
    else navigate('/vods');
  };

  const youtubeUrl = `https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}`;

  return (
    <SimpleBar className="min-h-0 h-full w-full">
      <div className="mx-auto w-full max-w-[1280px] p-2 md:p-4">
        <button
          onClick={goBack}
          className="mb-3 flex h-9 w-fit cursor-pointer items-center gap-1 rounded-md border border-transparent bg-[#6366f1] px-3 text-sm font-medium text-white transition-all duration-200 hover:bg-[#4f46e5]"
        >
          <ArrowLeft size={16} /> Back
        </button>

        {isLoading && <Loading />}

        {error && (
          <div className="mt-12 text-center">
            <p className="text-sm font-medium text-red-400">Couldn&apos;t load this VOD from YouTube.</p>
            <p className="mt-1 text-sm break-words text-gray-400">{error.message}</p>
          </div>
        )}

        {!isLoading && !error && !vod && (
          <div className="mt-12 text-center">
            <p className="text-gray-400">This VOD isn&apos;t available.</p>
            <Link to="/vods" className="mt-4 inline-block text-primary hover:underline">
              Browse all VODs
            </Link>
          </div>
        )}

        {vod && (
          <>
            <div className="relative aspect-video w-full overflow-hidden rounded-md border border-[#222230] bg-black">
              {vod.embeddable ? (
                <iframe
                  key={vod.id}
                  className="absolute inset-0 h-full w-full"
                  src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(vod.id)}?rel=0&playsinline=1`}
                  title={vod.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                />
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-4 text-center">
                  <p className="text-sm text-gray-400">This video can&apos;t be played outside YouTube.</p>
                  <a
                    href={youtubeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="border border-primary text-primary font-semibold flex items-center gap-1 px-3 py-1 rounded hover:bg-primary/10 transition-colors"
                  >
                    <ExternalLink size={16} /> Watch on YouTube
                  </a>
                </div>
              )}
            </div>

            <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <h1 className="text-xl font-semibold break-words text-[#f0f0f5]">{vod.title}</h1>
                <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-text-secondary">
                  <span>{DATE_FORMATTER.format(new Date(vod.created_at))}</span>
                  {vod.duration > 0 && <span>{toHHMMSS(vod.duration)}</span>}
                  {vod.is_live && <span className="font-bold text-[#E40005]">LIVE</span>}
                </div>
              </div>
              <a
                href={youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-fit shrink-0 items-center gap-1 rounded border border-primary px-3 py-1 text-sm font-semibold text-primary transition-colors hover:bg-primary/10"
              >
                <ExternalLink size={16} /> Open on YouTube
              </a>
            </div>
          </>
        )}
      </div>
      <Footer />
    </SimpleBar>
  );
}
