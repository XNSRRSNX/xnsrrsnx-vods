import { useQuery, useQueryClient } from '@tanstack/react-query';
import { getVod, listVods, type VodData } from './youtube-client';

const STALE_TIME = 10 * 60 * 1000;

/** The whole playlist, newest first. Filtering and paging happen in the UI. */
export function useVods() {
  return useQuery<VodData[]>({
    queryKey: ['vods'],
    queryFn: ({ signal }) => listVods(signal),
    staleTime: STALE_TIME,
    retry: 1,
    throwOnError: false,
  });
}

export function useVod(videoId: string) {
  const queryClient = useQueryClient();

  return useQuery<VodData | null>({
    queryKey: ['vod', videoId],
    queryFn: ({ signal }) => getVod(videoId, signal),
    initialData: () => queryClient.getQueryData<VodData[]>(['vods'])?.find((v) => v.id === videoId),
    staleTime: STALE_TIME,
    enabled: !!videoId,
    retry: 1,
    throwOnError: false,
  });
}
