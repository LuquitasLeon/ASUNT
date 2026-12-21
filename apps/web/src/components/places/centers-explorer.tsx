'use client';

import { DAY_NAMES, type IsoDay, OpeningHours, type PlaceModel, type PractitionerModel } from '@asunt/contracts';
import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useMemo, useState } from 'react';
import { cx } from '@/lib/format';
import { Rule } from '../motion/rule';
import { Icon } from '../ui/icons';
import { LiveStatus, useNow } from '../ui/live-status';
import { PlaceContacts } from './place-card';

const DAYS: IsoDay[] = [1, 2, 3, 4, 5];
const shortName = (title: string) => title.split(' ').at(-1)!;
type Person = PractitionerModel & { center?: string };

/** El buscador del sitio y el inicio llegan con la especialidad elegida: ?especialidad=Cardiología */
function SpecialtyFromUrl({ onChange }: { onChange: (value: string) => void }) {
  const value = useSearchParams().get('especialidad');
  useEffect(() => { if (value) onChange(value); }, [value, onChange]);
  return null;
}

/** Tabla de profesionales; en el celular cada fila se apila. */
function PeopleTable({ people, caption }: { people: Person[]; caption: string }) {
  const now = useNow();
  const withCenter = people.some((person) => person.center);
  const cell = 'max-md:block md:py-3 md:pr-5';
  return (
    <table className="w-full text-left max-md:block">
      <caption className="sr-only">{caption}</caption>
      <thead className="max-md:sr-only"><tr className="border-b border-tinta text-gris">{['Profesional', 'Especialidad', ...(withCenter ? ['Centro'] : []), 'Días y horarios'].map((name) => <th key={name} scope="col" className="py-2 pr-5 font-normal">{name}</th>)}</tr></thead>
      <tbody className="max-md:block max-md:border-t max-md:border-tinta">
        {people.map((person) => {
          const hours = OpeningHours.from(person.hours);
          return (
            <tr key={person.id} className="border-b border-linea align-baseline max-md:block max-md:py-3.5">
              <td className={cx(cell, 'title-sm')}>{person.name}</td>
              <td className={cell}>{person.specialty}</td>
              {withCenter && <td className={cell}><span className="md:hidden">Centro </span>{person.center}</td>}
              <td className={cx(cell, 'tabular-nums')}>{hours.toLines().map((line) => <span key={line} className="block">{line}</span>)}{now && hours.isOpenAt(now) && <span className="block font-semibold text-abierto">Atiende en este horario</span>}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

/** Directorio de especialistas: busca por especialidad y día en los tres centros a la vez. */
export function CentersExplorer({ centers }: { centers: PlaceModel[] }) {
  const [specialty, setSpecialty] = useState('');
  const [day, setDay] = useState<IsoDay | null>(null);
  const everyone = useMemo<Person[]>(() => centers.flatMap((center) => center.practitioners.map((person) => ({ ...person, center: shortName(center.title) }))), [centers]);
  const specialties = useMemo(() => [...new Set(everyone.flatMap((p) => p.specialty.split(' y ')))].sort((a, b) => a.localeCompare(b, 'es')), [everyone]);
  const results = everyone.filter((p) => (!specialty || p.specialty.split(' y ').includes(specialty)) && (!day || OpeningHours.from(p.hours).rangesOn(day).length > 0));
  const active = specialty !== '' || day !== null;

  return (
    <div className="space-y-[clamp(3rem,6vw,5rem)]">
      <Suspense fallback={null}><SpecialtyFromUrl onChange={setSpecialty} /></Suspense>
      <div className="rounded-md bg-(--t) p-5 sm:p-8">
        <h2 className="title-md mb-5">Buscar un especialista</h2>
        <div className="grid gap-x-12 gap-y-7 lg:grid-cols-[1fr_15rem]">
          <fieldset>
            <legend className="mb-2 text-gris">Especialidad</legend>
            <div className="grid grid-cols-2 gap-x-6 border-t border-[#b9d3dd] sm:grid-cols-3 lg:grid-cols-4">
              {specialties.map((name) => (
                <button key={name} type="button" aria-pressed={specialty === name} onClick={() => setSpecialty(specialty === name ? '' : name)} className={cx('min-h-11 border-b border-[#b9d3dd] py-2 text-left leading-tight [overflow-wrap:anywhere] transition-[background-color,color,padding] duration-300 ease-suave', specialty === name ? 'bg-(--c) pl-3 text-white' : 'hover:text-(--c)')}>{name}</button>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend className="mb-2 text-gris">Día</legend>
            <div className="grid grid-cols-2 gap-x-6 border-t border-[#b9d3dd] sm:grid-cols-5 lg:grid-cols-1">
              {DAYS.map((value) => <button key={value} type="button" aria-pressed={day === value} onClick={() => setDay(day === value ? null : value)} className={cx('min-h-11 border-b border-[#b9d3dd] text-left transition-[background-color,color,padding] duration-300 ease-suave', day === value ? 'bg-(--c) pl-3 text-white' : 'hover:text-(--c)')}>{DAY_NAMES[value]}</button>)}
            </div>
          </fieldset>
        </div>
        <div aria-live="polite">
          {active && (
            <div className="mt-9">
              <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-6">
                <p className="title-md">{results.length === 0 ? 'No hay profesionales con esa combinación.' : results.length === 1 ? '1 profesional' : `${results.length} profesionales`}</p>
                <button type="button" className="min-h-11 text-enlace underline underline-offset-4" onClick={() => { setSpecialty(''); setDay(null); }}>Limpiar filtros</button>
              </div>
              {results.length > 0 && <PeopleTable people={results} caption="Profesionales encontrados" />}
            </div>
          )}
        </div>
      </div>

      <div>
        <Rule className="mb-4" />
        <h2 className="title-md mb-6">Los tres centros</h2>
        <div className="border-t border-linea">
          {centers.map((center, i) => (
            <details key={center.id} id={center.slug} open={i === 0} className="group border-b border-linea">
              <summary className="grid grid-cols-[1fr_auto] items-center gap-x-8 gap-y-1 py-5 transition-colors duration-300 hover:text-(--c) md:grid-cols-[1.4fr_1fr_auto]">
                <span><span className="title-md block">{center.title}</span><span className="text-gris">{center.address}</span></span>
                <LiveStatus hours={center.hours} className="max-md:order-last" />
                <Icon name="chevron" className="text-enlace transition-transform duration-300 group-open:rotate-180" />
              </summary>
              <div className="space-y-5 pt-2 pb-9">
                <p>{OpeningHours.from(center.hours).toLines().join('. ')}</p>
                {center.summary && <p className="max-w-2xl text-gris">{center.summary}</p>}
                <PlaceContacts place={center} />
                {center.practitioners.length > 0 && <PeopleTable people={center.practitioners} caption={`Especialistas de ${center.title}`} />}
                {!center.scheduleVerified && center.scheduleSources.length > 0 && (
                  <p className="rounded-[3px] bg-niebla p-4">Horarios sujetos a confirmación del centro. Planilla original: {center.scheduleSources.map((source, n) => <span key={source.url}>{n > 0 && ', '}<a className="text-enlace underline underline-offset-4" href={source.url} target="_blank" rel="noopener noreferrer">{source.label}<span className="sr-only"> de {center.title} (se abre en otra pestaña)</span></a></span>)}.</p>
                )}
              </div>
            </details>
          ))}
        </div>
      </div>
    </div>
  );
}
