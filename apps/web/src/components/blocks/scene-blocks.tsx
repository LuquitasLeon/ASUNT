'use client';

import { useRef } from 'react';
import { Rule } from '../motion/rule';
import { useScene } from '../motion/use-gsap-scene';
import { HourChart } from '../ui/hour-chart';
import { useNow } from '../ui/live-status';
import type { BlockProps } from './block-renderer';
import { BlockTitle } from './block-title';

/** Porcentajes de cobertura con un filete proporcional debajo de cada uno. */
export function CoverageBlock({ block }: BlockProps<'coverage'>) {
  const ref = useRef<HTMLUListElement>(null);
  useScene(ref, ({ gsap, all }) => {
    for (const bar of all('[data-bar]')) gsap.from(bar, { scaleX: 0, duration: 1.3, ease: 'power3.out', scrollTrigger: { trigger: bar, start: 'top 94%', once: true } });
  });
  return (
    <>
      <BlockTitle>{block.title}</BlockTitle>
      <ul ref={ref} className="border-t border-linea">
        {block.items.map((item) => {
          const percent = /^(\d+)\s*%/.exec(item.value)?.[1];
          return (
            <li key={item.name} className="relative flex items-baseline justify-between gap-6 border-b border-linea py-5">
              <div><h3 className="title-sm">{item.name}</h3>{item.detail && <p className="mt-1 max-w-xl text-gris">{item.detail}</p>}</div>
              <p className="shrink-0 font-display text-[clamp(1.5rem,3vw,2.1rem)] leading-none">{item.value}</p>
              {percent && <span data-bar className="absolute -bottom-px left-0 h-0.5 origin-left bg-(--c)" style={{ width: `${percent}%` }} aria-hidden="true" />}
            </li>
          );
        })}
      </ul>
    </>
  );
}

/** Línea de tiempo: el filete avanza con la lectura y cada año toma color al llegar. */
export function TimelineBlock({ block }: BlockProps<'timeline'>) {
  const ref = useRef<HTMLOListElement>(null);
  useScene(ref, ({ gsap, all, root }) => {
    gsap.from(root.querySelector('[data-line]'), { scaleY: 0, ease: 'none', scrollTrigger: { trigger: root, start: 'top 65%', end: 'bottom 65%', scrub: 0.4 } });
    for (const year of all('[data-year]')) gsap.from(year, { color: '#a9bcc7', ease: 'none', scrollTrigger: { trigger: year, start: 'top 85%', end: 'top 55%', scrub: 0.4 } });
  });
  return (
    <>
      <BlockTitle>{block.title}</BlockTitle>
      <ol ref={ref} className="relative pl-7 sm:pl-12">
        <span className="absolute inset-y-2 left-0 w-0.5 bg-linea" aria-hidden="true" />
        <span data-line className="absolute inset-y-2 left-0 w-0.5 origin-top bg-(--c)" aria-hidden="true" />
        {block.items.map((item) => (
          <li key={item.year} className="grid gap-x-12 gap-y-3 pb-[clamp(3rem,7vw,6rem)] last:pb-2 md:grid-cols-[minmax(0,1fr)_1.25fr] md:items-baseline">
            <p data-year className="font-display text-[clamp(3.6rem,10vw,7.5rem)] leading-[0.95] tracking-[-0.03em]">{item.year}</p>
            <div><h3 className="title-md">{item.title}</h3><p className="mt-2 max-w-xl text-lg text-gris">{item.text}</p></div>
          </li>
        ))}
      </ol>
    </>
  );
}

/** Horarios de un servicio sobre el eje de la mañana. */
export function TubesBlock({ block }: BlockProps<'tubes'>) {
  const now = useNow();
  const weekend = now && [0, 6].includes(new Date(now.toLocaleString('en-US', { timeZone: 'America/Argentina/Tucuman' })).getDay());
  return (
    <>
      <BlockTitle>{block.title}</BlockTitle>
      <HourChart now={weekend ? null : now} rows={block.items.map((item) => ({ key: item.label, label: item.label, ranges: [{ from: item.from, to: item.to }], note: item.note }))} />
    </>
  );
}

/** Etapas en orden, cada una con su filete. */
export function JourneyBlock({ block }: BlockProps<'journey'>) {
  return (
    <>
      <BlockTitle>{block.title}</BlockTitle>
      <ol className="grid gap-x-8 gap-y-10 sm:grid-cols-2 xl:grid-cols-4">
        {block.items.map((item, i) => (
          <li key={item.title}>
            <Rule />
            <p aria-hidden="true" className="mt-4 font-display text-[2.6rem] leading-none text-(--c)">{i + 1}</p>
            <h3 className="title-sm mt-3">{item.title}</h3>
            <p className="mt-2 text-gris">{item.text}</p>
          </li>
        ))}
      </ol>
    </>
  );
}
