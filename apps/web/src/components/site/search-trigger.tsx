'use client';

import { Icon } from '../ui/icons';

export const SEARCH_EVENT = 'asunt-open-search';

/** Campo grande del inicio: abre el mismo buscador de la cabecera. */
export function SearchTrigger({ className }: { className?: string }) {
  return (
    <button type="button" onClick={() => window.dispatchEvent(new Event(SEARCH_EVENT))} className={`group flex min-h-15 w-full max-w-2xl items-center gap-3 rounded-md bg-white pr-2 pl-4 text-left text-tinta ${className ?? ''}`}>
      <Icon name="search" className="size-6 text-petroleo" />
      <span className="grow py-2 leading-tight text-gris sm:text-lg">Buscar un médico, un trámite o un horario</span>
      <span aria-hidden="true" className="hidden min-h-11 items-center rounded-[3px] bg-sol px-5 font-semibold transition-colors duration-300 group-hover:bg-tinta group-hover:text-white sm:flex">Buscar</span>
    </button>
  );
}
