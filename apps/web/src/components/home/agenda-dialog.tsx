'use client';

import { agendaOn, DAY_NAMES, type IsoDay, OpeningHours, type PlaceModel } from '@asunt/contracts';
import { useMemo, useState } from 'react';
import { cx } from '@/lib/format';
import { TextLink } from '../ui/button';
import { HourChart } from '../ui/hour-chart';
import { Icon } from '../ui/icons';

const fold = (text: string) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
/** "Centro Médico Dr. Esteban Marchese" → "Marchese". */
const shortName = (title: string) => title.split(' ').at(-1) ?? title;
const chip = (active: boolean) => cx('min-h-11 shrink-0 rounded-full border-2 px-4 font-semibold whitespace-nowrap transition-colors', active ? 'border-petroleo bg-petroleo text-white' : 'border-linea bg-white hover:border-petroleo');

/** Todos los horarios de los tres centros: por día, por centro y con buscador. */
export function AgendaBoard({ centers, now, onClose }: { centers: PlaceModel[]; now: Date | null; onClose: () => void }) {
  const people = useMemo(() => centers.flatMap((center) => center.practitioners.map((person) => ({ ...person, center: center.id, centerName: shortName(center.title) }))), [centers]);
  const days = useMemo(() => ([1, 2, 3, 4, 5, 6, 7] as IsoDay[]).filter((day) => agendaOn(people, day).length > 0), [people]);
  const today = now ? OpeningHours.localParts(now).day : null;
  const [day, setDay] = useState<IsoDay>(() => (today && days.includes(today) ? today : days.find((d) => today !== null && d > today) ?? days[0] ?? 1));
  const [center, setCenter] = useState<string | null>(null);
  const [query, setQuery] = useState('');

  const chosen = people.filter((person) => !center || person.center === center);
  const entries = agendaOn(chosen, day).filter((entry) => fold(entry.specialty).includes(fold(query.trim())));
  const rows = entries.map((entry) => {
    const who = chosen
      .filter((person) => person.specialty.split(' y ').includes(entry.specialty))
      .map((person) => ({ ...person, ranges: OpeningHours.from(person.hours).rangesOn(day) }))
      .filter((person) => person.ranges.length);
    return {
      key: entry.specialty,
      label: entry.specialty,
      ranges: entry.ranges,
      note: (
        <ul className="flex flex-wrap gap-x-5 gap-y-1 text-[0.95rem]">
          {who.map((person) => <li key={person.id}><span className="font-semibold text-tinta">{person.name}</span> · {person.centerName} · {person.ranges.map((r) => `${r.from} a ${r.to}`).join(' y ')}</li>)}
        </ul>
      ),
    };
  });

  return (
    <div className="flex h-full flex-col">
      <header className="sec sec-prestaciones on-dark flex items-start justify-between gap-4 bg-petroleo px-[clamp(1.2rem,3vw,2.2rem)] py-5 text-white">
        <div>
          <h2 className="title-md">Horarios de especialistas</h2>
          <p className="mt-1 text-white/90">Horario habitual de los tres centros médicos. Puede cambiar en feriados.</p>
        </div>
        <button type="button" onClick={onClose} className="flex min-h-12 shrink-0 items-center gap-2 rounded-full bg-white/15 px-4 font-semibold hover:bg-white/30"><Icon name="close" className="size-5" />Cerrar</button>
      </header>
      <div className="sec sec-prestaciones grow overflow-y-auto px-[clamp(1.2rem,3vw,2.2rem)] pt-5 pb-8" data-lenis-prevent>
        <div className="mb-5 space-y-4">
          <div role="group" aria-label="Día" className="-mx-1 flex gap-2 overflow-x-auto px-1 py-1 sm:flex-wrap">
            {days.map((d) => <button key={d} type="button" aria-pressed={d === day} onClick={() => setDay(d)} className={chip(d === day)}>{DAY_NAMES[d]}{d === today && ' (hoy)'}</button>)}
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <div role="group" aria-label="Centro médico" className="-mx-1 flex max-w-full gap-2 overflow-x-auto px-1 py-1 sm:flex-wrap">
              <button type="button" aria-pressed={!center} onClick={() => setCenter(null)} className={chip(!center)}>Los tres centros</button>
              {centers.map((c) => <button key={c.id} type="button" aria-pressed={center === c.id} onClick={() => setCenter(c.id)} className={chip(center === c.id)}>{shortName(c.title)}</button>)}
            </div>
            <label className="flex min-h-12 grow items-center gap-2 rounded-md border-2 border-linea px-3 focus-within:border-petroleo sm:max-w-xs">
              <Icon name="search" className="size-5 text-petroleo" />
              <span className="sr-only">Buscar una especialidad</span>
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar una especialidad" className="min-w-0 grow bg-transparent py-2 outline-none" />
            </label>
          </div>
        </div>
        <p className="mb-2 font-semibold" aria-live="polite">{entries.length ? `${entries.length} ${entries.length === 1 ? 'especialidad atiende' : 'especialidades atienden'} el ${DAY_NAMES[day].toLowerCase()}` : 'No hay especialidades con ese nombre ese día.'}</p>
        {rows.length > 0 && <HourChart key={`${day}-${center}`} now={day === today ? now : null} rows={rows} />}
        <TextLink href="/prestaciones/centros-medicos" className="mt-4">Direcciones y teléfonos de los centros</TextLink>
      </div>
    </div>
  );
}
