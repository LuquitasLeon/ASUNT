'use client';

import { DAY_NAMES, nextAgenda, type PlaceModel } from '@asunt/contracts';
import { useMemo } from 'react';
import { TextLink } from '../ui/button';
import { HourChart } from '../ui/hour-chart';
import { useNow } from '../ui/live-status';

const VISIBLE = 8;

/** Especialidades de los tres centros con su horario de hoy; si ya no hay atención, las del próximo día. */
export function TodaySpecialists({ centers }: { centers: PlaceModel[] }) {
  const now = useNow();
  const people = useMemo(() => centers.flatMap((center) => center.practitioners), [centers]);
  const agenda = now && nextAgenda(people, now);
  const title = !agenda ? 'Especialistas' : agenda.offset === 0 ? 'Hoy atienden' : agenda.offset === 1 ? 'Mañana atienden' : `El ${DAY_NAMES[agenda.day].toLowerCase()} atienden`;
  return (
    <section aria-labelledby="hoy-atienden" className="sm:min-h-[29rem] max-sm:min-h-[25rem] max-sm:[&_li:nth-child(n+6)]:hidden">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-6"><h2 id="hoy-atienden" className="title-md">{title}</h2><p className="text-gris">Horario habitual de los tres centros</p></div>
      {agenda && (
        <HourChart
          now={agenda.offset === 0 ? now : null}
          rows={agenda.entries.slice(0, VISIBLE).map((entry) => ({ key: entry.specialty, label: entry.specialty, ranges: entry.ranges, href: `/prestaciones/centros-medicos?especialidad=${encodeURIComponent(entry.specialty)}` }))}
        />
      )}
      <TextLink href="/prestaciones/centros-medicos" className="mt-3">{agenda && agenda.entries.length > VISIBLE ? `Ver las ${agenda.entries.length} especialidades y sus profesionales` : 'Ver especialidades y profesionales'}</TextLink>
    </section>
  );
}
