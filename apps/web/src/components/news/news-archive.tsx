'use client';

import type { NewsSummary, Paginated } from '@asunt/contracts';
import { useEffect, useRef, useState } from 'react';
import { cx } from '@/lib/format';
import { buttonClass } from '../ui/button';
import { NewsCard } from './news-card';

/** Archivo completo con filtros por texto y año. */
export function NewsArchive({ initial, years }: { initial: Paginated<NewsSummary>; years: number[] }) {
  const [query, setQuery] = useState('');
  const [year, setYear] = useState<number | null>(null);
  const [data, setData] = useState(initial);
  const [state, setState] = useState<'ready' | 'loading' | 'error'>('ready');
  const first = useRef(true);
  const request = useRef<AbortController | null>(null);

  const load = async (page: number) => {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setState('loading');
    try {
      const params = new URLSearchParams({ page: String(page), pageSize: String(initial.pageSize), q: query, ...(year ? { year: String(year) } : {}) });
      const response = await fetch(`/api/site/news?${params}`, { signal: controller.signal });
      if (!response.ok) throw new Error();
      const next = (await response.json()) as Paginated<NewsSummary>;
      setData((current) => (page === 1 ? next : { ...next, items: [...current.items, ...next.items] }));
      setState('ready');
    } catch {
      if (!controller.signal.aborted) setState('error');
    }
  };

  useEffect(() => {
    if (first.current) { first.current = false; return; }
    const timer = setTimeout(() => void load(1), 250);
    return () => clearTimeout(timer);
    // load usa siempre los filtros actuales
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, year]);

  return (
    <>
      <div className="mb-10 space-y-5">
        <label className="block max-w-xl font-semibold">Buscar en las noticias<input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Por ejemplo: vacunas" className="mt-1.5 block w-full rounded-[3px] border border-gris px-4 py-3 font-normal hover:border-tinta" /></label>
        <div role="group" aria-label="Filtrar por año" className="flex flex-wrap gap-2">
          {[null, ...years].map((value) => <button key={value ?? 'todas'} type="button" aria-pressed={year === value} onClick={() => setYear(value)} className={cx('min-h-11 min-w-14 border-b-2 px-2 tabular-nums transition-colors duration-300', year === value ? 'border-azul font-semibold' : 'border-transparent text-gris hover:border-linea')}>{value ?? 'Todas'}</button>)}
        </div>
        <p aria-live="polite">{state === 'error' ? 'No pudimos cargar las noticias. Revisá tu conexión y probá de nuevo.' : `${data.total} ${data.total === 1 ? 'noticia' : 'noticias'}`}</p>
      </div>
      <div className={cx('grid gap-x-10 gap-y-12 transition-opacity sm:grid-cols-2 lg:grid-cols-3', state === 'loading' && 'opacity-50')}>{data.items.map((news) => <NewsCard key={news.id} news={news} />)}</div>
      {data.items.length < data.total && <button type="button" disabled={state === 'loading'} onClick={() => void load(data.page + 1)} className={`${buttonClass()} mt-12`}>{state === 'loading' ? 'Cargando…' : 'Ver más noticias'}</button>}
    </>
  );
}
