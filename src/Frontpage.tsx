import SimpleBar from 'simplebar-react';
import CustomLink from './utils/CustomLink';
import Footer from './utils/Footer';
import Loading from './utils/Loading';
import { useMediaQuery } from './utils/useMediaQuery';
import { useVods } from './utils/useVods';
import Vod from './vods/Vod';

export default function Frontpage() {
  const isMobile = useMediaQuery('(max-width: 800px)');
  const { data, isLoading, error } = useVods();

  if (isLoading) return <Loading />;

  const recent = data?.slice(0, isMobile ? 2 : 3) ?? [];

  return (
    <SimpleBar className="min-h-0 h-full w-full">
      <div className="p-2 md:p-4">
        <div className="flex justify-center w-full">
          <div className={`flex flex-col ${isMobile ? 'w-full' : 'w-1/2'}`}>
            <div className="bg-dark-light border border-gray-700 rounded p-2 mt-1 w-full">
              <div className="flex items-center justify-between mb-3">
                <h6 className="text-primary font-semibold">Recent Vods</h6>
                <CustomLink href="/vods" className="text-primary text-sm hover:underline">
                  See all →
                </CustomLink>
              </div>
              {error ? (
                <p className="py-4 text-center text-sm break-words text-gray-400">
                  Couldn&apos;t load VODs from YouTube. {error.message}
                </p>
              ) : recent.length === 0 ? (
                <p className="py-4 text-center text-sm text-gray-400">No VODs yet.</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 mt-2 justify-center">
                  {recent.map((vod) => (
                    <Vod key={vod.id} vod={vod} />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </SimpleBar>
  );
}
