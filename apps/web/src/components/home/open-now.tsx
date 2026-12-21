'use client';

import { OpeningHours, type PlaceModel } from '@asunt/contracts';
import { phoneHref, whatsappHref } from '@/lib/format';
import { Icon } from '../ui/icons';
import { LiveStatus, useNow } from '../ui/live-status';

/** Qué está abierto en este momento: una línea por lugar, con el teléfono a mano. */
export function OpenNow({ places }: { places: PlaceModel[] }) {
  const now = useNow();
  const open = now ? places.filter((place) => OpeningHours.from(place.hours).isOpenAt(now)).length : 0;
  return (
    <section aria-labelledby="donde-atendemos">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-6"><h2 id="donde-atendemos" className="title-md">Dónde atendemos</h2><p className="text-gris">{now && (open > 0 ? `Hay ${open} ${open === 1 ? 'lugar abierto' : 'lugares abiertos'} ahora` : 'Ahora está todo cerrado')}</p></div>
      <ul className="border-t-2 border-petroleo">
        {places.map((place) => {
          const number = place.whatsapp ?? place.phone;
          return (
            <li key={place.id} className="grid min-h-[3.2rem] grid-cols-[1fr_auto] items-center gap-x-4 border-b border-[#b9d3dd] py-1">
              <span className="min-w-0"><span className="block leading-snug font-semibold">{place.title}</span><LiveStatus hours={place.hours} className="text-[0.95rem] leading-snug" /></span>
              {number && <a href={place.whatsapp ? whatsappHref(number) : phoneHref(number)} target={place.whatsapp ? '_blank' : undefined} rel="noopener noreferrer" className="group flex min-h-11 items-center gap-2 whitespace-nowrap text-enlace"><Icon name={place.whatsapp ? 'whatsapp' : 'phone'} className="size-5" /><span className="link-draw tabular-nums">{number}</span><span className="sr-only"> de {place.title}{place.whatsapp && ', por WhatsApp (se abre en otra pestaña)'}</span></a>}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
