import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import type SimpleBarCore from 'simplebar-core';
import SimpleBar from 'simplebar-react';
import { useDebouncedSetter } from '../utils/debounceHelper';
import FilterBar from '../utils/FilterBar';
import Footer from '../utils/Footer';
import { toDateKey } from '../utils/helpers';
import Loading from '../utils/Loading';
import PaginationControls from '../utils/PaginationControls';
import { useListFilters } from '../utils/useListFilters';
import { useVods } from '../utils/useVods';
import Vod from './Vod';

const FILTERS = ['Default', 'Date', 'Title'] as const;

export default function Vods() {
  const location = useLocation();
  const todayString = toDateKey(new Date().toISOString());
  const scrollRef = useRef<SimpleBarCore | null>(null);

  const { state, updateParams, changeFilter } = useListFilters({
    filterOptions: FILTERS,
    searchParamKey: { search: 'title', from: 'from', to: 'to' },
    defaultFilter: 'Default',
    todayString,
  });

  const [inputTitle, setInputTitle] = useState(state.inputSearch);

  useEffect(() => {
    setInputTitle(state.inputSearch);
  }, [state.inputSearch]);

  const debouncedSetTitle = useDebouncedSetter((val: string) => {
    updateParams({ title: val, filter: 'Title', page: '1' });
  }, 500);

  const handleClearTitle = () => {
    setInputTitle('');
    updateParams({ title: null, filter: 'Title', page: '1' });
  };

  const { data: allVods, isLoading, error } = useVods();

  const filtered = useMemo(() => {
    if (!allVods) return null;

    if (state.filter === 'Title' && inputTitle.trim()) {
      const needle = inputTitle.trim().toLowerCase();
      return allVods.filter((vod) => vod.title.toLowerCase().includes(needle));
    }

    if (state.filter === 'Date') {
      return allVods.filter((vod) => {
        const day = toDateKey(vod.created_at);
        if (state.filterStartDate && day < state.filterStartDate) return false;
        if (state.filterEndDate && day > state.filterEndDate) return false;
        return true;
      });
    }

    return allVods;
  }, [allVods, state.filter, state.filterStartDate, state.filterEndDate, inputTitle]);

  const totalVods = filtered?.length ?? null;
  const totalPages = Math.ceil((totalVods || 0) / state.limit);
  const page = Math.min(Math.max(state.page, 1), Math.max(totalPages, 1));
  const vods = filtered ? filtered.slice((page - 1) * state.limit, page * state.limit) : null;

  const earliestDate = allVods && allVods.length > 0 ? toDateKey(allVods[allVods.length - 1].created_at) : '';

  const paginationParams = {
    ...(state.filter !== 'Default' ? { filter: state.filter } : {}),
    ...(state.filter === 'Date' ? { from: state.filterStartDate, to: state.filterEndDate } : {}),
    ...(inputTitle ? { title: inputTitle } : {}),
  };

  useEffect(() => {
    const el = scrollRef.current?.getScrollElement();
    if (!el) return;

    const savedScroll = sessionStorage.getItem(`scroll-${location.key}`);

    if (savedScroll) {
      el.scrollTo({ top: parseInt(savedScroll, 10), behavior: 'instant' });
    } else {
      el.scrollTo({ top: 0, behavior: 'smooth' });
    }

    let scrollTimeout: number;

    const handleScroll = () => {
      if (scrollTimeout) window.clearTimeout(scrollTimeout);

      scrollTimeout = window.setTimeout(() => {
        sessionStorage.setItem(`scroll-${location.key}`, el.scrollTop.toString());
      }, 150);
    };

    el.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      el.removeEventListener('scroll', handleScroll);
      if (scrollTimeout) window.clearTimeout(scrollTimeout);
    };
  }, [state.page, location.key]);

  return (
    <SimpleBar ref={scrollRef} className="min-h-0 h-full w-full">
      <div className="p-2 md:p-4 w-full">
        <div className="flex justify-center mt-2 flex-col items-center">
          {totalVods !== null && (
            <h4 className="text-primary text-3xl uppercase font-medium">{`${totalVods} ${totalVods === 1 ? 'Vod' : 'Vods'}`}</h4>
          )}
        </div>
        <div className="max-w-[1600px] mx-auto">
          <FilterBar
            mode="vods"
            filterValue={state.filter}
            onFilterChange={(val) => {
              const e = { target: { value: val } } as React.ChangeEvent<HTMLSelectElement>;
              changeFilter(e);
            }}
            searchValue={inputTitle}
            onSearchChange={setInputTitle}
            debouncedOnSearchChange={debouncedSetTitle}
            onSearchClear={handleClearTitle}
            dateStartValue={state.inputStartDate}
            dateEndValue={state.inputEndDate}
            onDateStartChange={(val) => updateParams({ from: val, page: '1' })}
            onDateEndChange={(val) => updateParams({ to: val, page: '1' })}
            maxDate={todayString}
            minDate={earliestDate}
            showDateRange={state.filter === 'Date'}
            showSearch={state.filter === 'Title'}
            searchPlaceholder="Search by Title"
            filterOptions={FILTERS}
          />
        </div>

        {isLoading && <Loading />}

        {error && (
          <div className="mx-auto mt-12 max-w-xl text-center">
            <p className="text-sm font-medium text-red-400">Couldn&apos;t load VODs from YouTube.</p>
            <p className="mt-1 text-sm break-words text-gray-400">{error.message}</p>
          </div>
        )}

        {!isLoading && !error && vods && vods.length === 0 && (
          <p className="mt-12 text-center text-gray-400 text-sm">No VODs found matching your search filters.</p>
        )}

        {vods && vods.length > 0 && (
          <div className="max-w-[1600px] mx-auto grid grid-cols-1 gap-6 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 mt-2">
            {vods.map((vod, index) => (
              <div key={vod.id}>
                <Vod vod={vod} priority={index < 10} />
              </div>
            ))}
          </div>
        )}
        <div className={`flex justify-center ${totalPages <= 1 ? 'mt-2' : 'mt-4'} items-center flex-col md:flex-row`}>
          <PaginationControls page={page} totalPages={totalPages} preserveParams={paginationParams} />
        </div>
      </div>
      <Footer />
    </SimpleBar>
  );
}
