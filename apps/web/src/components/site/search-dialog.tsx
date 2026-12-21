'use client';

import type { SearchHit } from '@asunt/contracts';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { Icon } from '../ui/icons';

const SUGGESTIONS = ['Cardiología', 'Farmacia', 'Token', 'PAS', 'Vacunas'];
const KIND: Record<SearchHit['kind'], string> = { specialty: 'Especialidad', page: 'Página', news: 'Noticia' };

export function SearchDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState('');
  const [hits, setHits] = useState<SearchHit[] | null>(null);
  const [failed, setFailed] = useState(false);
  const term = query.trim();

  useEffect(() => {
    if (open) dialog.current?.showModal();
    else dialog.current?.close();
  }, [open]);

  useEffect(() => {
    setFailed(false);
    if (term.length < 2) { setHits(null); return; }
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const response = await fetch(`/api/site/search?q=${encodeURIComponent(term)}`, { signal: controller.signal });
        if (!response.ok) throw new Error();
        setHits((await response.json()) as SearchHit[]);
      } catch {
        if (!controller.signal.aborted) setFailed(true);
      }
    }, 180);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [term]);

  return (
    <dialog ref={dialog} onClose={onClose} onClick={(event) => event.target === dialog.current && onClose()} aria-label="Buscar" data-lenis-prevent className="w-screen bg-white">
      <div className="wrap py-6 sm:py-10">
        <div className="flex items-center gap-3 border-b border-tinta">
          <Icon name="search" />
          <label className="grow"><span className="sr-only">Qué estás buscando</span><input type="search" autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder="¿Qué estás buscando?" className="w-full bg-transparent py-4 font-display text-[clamp(1.3rem,3vw,2rem)] placeholder:text-gris focus-visible:outline-none" /></label>
          <button type="button" onClick={onClose} aria-label="Cerrar el buscador" className="grid size-11 shrink-0 place-items-center rounded-[3px] hover:bg-niebla"><Icon name="close" /></button>
        </div>
        <div aria-live="polite" className="max-h-[68vh] overflow-y-auto pt-4">
          {failed && <p className="py-3">No pudimos buscar. Revisá tu conexión y probá de nuevo.</p>}
          {!hits && !failed && <div className="flex flex-wrap items-center gap-x-6"><span className="text-gris">Búsquedas frecuentes</span>{SUGGESTIONS.map((s) => <button key={s} type="button" onClick={() => setQuery(s)} className="group min-h-11 font-semibold text-enlace"><span className="link-draw">{s}</span></button>)}</div>}
          {hits?.length === 0 && <p className="py-3 text-lg">No encontramos resultados para “{term}”. Probá con otra palabra o <Link href="/contacto" onClick={onClose} className="text-enlace underline">escribinos</Link>.</p>}
          {!!hits?.length && <ul>{hits.map((hit) => <li key={hit.kind + hit.path + hit.title} className="border-b border-linea last:border-0"><Link href={hit.path} onClick={onClose} className="group grid items-baseline gap-x-8 py-3.5 md:grid-cols-[7rem_1fr]"><span className="text-gris">{KIND[hit.kind]}</span><span className="min-w-0"><span className="title-sm link-draw">{hit.title}</span><span className="line-clamp-1 text-gris">{hit.excerpt}</span></span></Link></li>)}</ul>}
        </div>
      </div>
    </dialog>
  );
}
