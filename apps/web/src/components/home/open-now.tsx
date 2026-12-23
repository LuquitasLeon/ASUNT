'use client';

import { OpeningHours, type PlaceModel } from '@asunt/contracts';
import { cx, phoneHref, whatsappHref } from '@/lib/format';
import { Icon } from '../ui/icons';
import { StatusPill, useNow } from '../ui/live-status';

/** Qué está abierto en este momento: una línea por lugar, con su estado bien a la vista y el teléfono a mano. */
export function OpenNow({ places }: { places: PlaceModel[] }) {
  const now = useNow();
  const states = places.map((place) => (now ? OpeningHours.from(place.hours).statusAt(now) : null));
  const open = states.filter((status) => status?.open).length;
  return (
    <section aria-labelledby="donde-atendemos">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-6">
        <h2 id="donde-atendemos" className="title-md">Dónde atendemos</h2>
        {now && <p className="flex items-center gap-2 font-semibold"><span className={cx('size-2.5 rounded-full', open ? 'pulse-dot bg-abierto' : 'bg-gris')} aria-hidden="true" />{open > 0 ? `${open} de ${places.length} abiertos ahora` : 'Ahora está todo cerrado'}</p>}
      </div>
      <ul className="border-t-2 border-petroleo">
        {places.map((place, i) => {
          const number = place.whatsapp ?? place.phone;
          const status = states[i];
          return (
            <li key={place.id} data-state={status?.state} className="grid min-h-[3.4rem] grid-cols-[1fr_auto] items-center gap-x-4 border-b border-[#b9d3dd] py-1.5">
              <span className="min-w-0">
                <span className={cx('block leading-snug font-semibold', status && !status.open && 'text-gris')}>{place.title}</span>
                <span className="inline-flex min-h-7 items-center">{status && <StatusPill status={status} className="mt-0.5" />}</span>
              </span>
              {number && <a href={place.whatsapp ? whatsappHref(number) : phoneHref(number)} target={place.whatsapp ? '_blank' : undefined} rel="noopener noreferrer" className="group flex min-h-11 items-center gap-2 whitespace-nowrap text-enlace"><Icon name={place.whatsapp ? 'whatsapp' : 'phone'} className="size-5" /><span className="link-draw tabular-nums">{number}</span><span className="sr-only"> de {place.title}{place.whatsapp && ', por WhatsApp (se abre en otra pestaña)'}</span></a>}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
