'use client';

import { OpeningHours, type TimeRange } from '@asunt/contracts';
import { type ReactNode, useRef } from 'react';
import { cx } from '@/lib/format';
import { useScene } from '../motion/use-gsap-scene';
import { SmartLink } from './smart-link';

export interface HourRow {
  key: string;
  label: string;
  ranges: TimeRange[];
  note?: ReactNode;
  href?: string;
}

const minutes = (time: string) => { const [h = 0, m = 0] = time.split(':').map(Number); return h * 60 + m; };

/**
 * Cuadro horario: cada fila es una línea sobre el eje del día y un filete dorado marca la hora actual.
 * Los horarios también están en texto, así que el dibujo es solo un apoyo visual.
 */
export function HourChart({ rows, now }: { rows: HourRow[]; now: Date | null }) {
  const ref = useRef<HTMLDivElement>(null);
  const all = rows.flatMap((row) => row.ranges);
  const start = Math.floor(Math.min(...all.map((r) => minutes(r.from))) / 60);
  const end = Math.ceil(Math.max(...all.map((r) => minutes(r.to))) / 60);
  const at = (value: number) => `${((value - start * 60) / ((end - start) * 60)) * 100}%`;
  const time = now ? OpeningHours.localParts(now).time : null;
  const current = time && minutes(time) >= start * 60 && minutes(time) <= end * 60 ? at(minutes(time)) : null;
  const step = end - start > 8 ? 2 : 1;
  const ticks = Array.from({ length: Math.floor((end - start) / step) + 1 }, (_, i) => start + i * step);
  useScene(ref, ({ gsap, all: find, root }) => {
    gsap.from(find('[data-bar]'), { scaleX: 0, duration: 1, ease: 'power3.out', stagger: 0.05, scrollTrigger: { trigger: root, start: 'top 90%', once: true } });
  }, [rows.map((row) => row.key).join()]);
  const columns = 'grid grid-cols-[1fr_auto] items-center gap-x-5 sm:grid-cols-[minmax(8.5rem,1fr)_minmax(0,1.5fr)_6.4rem]';
  return (
    <div ref={ref}>
      <div className={cx(columns, 'h-7 text-[0.85rem] text-gris')} aria-hidden="true">
        <span className="relative col-span-2 h-full sm:col-span-1 sm:col-start-2">
          {ticks.map((hour, i) => <span key={hour} className={cx('absolute top-0 tabular-nums', i === 0 ? '' : i === ticks.length - 1 && hour === end ? '-translate-x-full' : '-translate-x-1/2')} style={{ left: at(hour * 60) }}>{hour}</span>)}
        </span>
      </div>
      <ul className="border-t-2 border-(--c)">
        {rows.map((row) => {
          const active = time !== null && row.ranges.some((r) => time >= r.from && time < r.to);
          const body = (
            <>
              <span className="min-w-0 py-2"><span className={cx('block leading-snug', row.href && 'link-draw inline', active && 'font-semibold')}>{row.label}</span>{active && <span className="sr-only"> (en este momento)</span>}</span>
              <span className="relative order-last col-span-2 h-4 self-stretch sm:order-none sm:col-span-1 sm:h-auto" aria-hidden="true">
                {row.ranges.map((range) => <span key={range.from} data-bar className={cx('absolute top-1/2 h-2 rounded-[2px] origin-left -translate-y-1/2', active ? 'bg-(--c)' : 'bg-[#86aebf]')} style={{ left: at(minutes(range.from)), width: `calc(${at(minutes(range.to))} - ${at(minutes(range.from))})` }} />)}
                {current && <span className="absolute inset-y-0 w-[3px] bg-sol" style={{ left: current }} />}
              </span>
              <span className="text-right text-[0.95rem] whitespace-nowrap tabular-nums">{row.ranges.map((r) => <span key={r.from} className="block">{r.from} a {r.to}</span>)}</span>
            </>
          );
          const style = cx(columns, 'min-h-11 group');
          return (
            <li key={row.key} className="border-b border-[#b9d3dd]">
              {row.href ? <SmartLink href={row.href} className={cx(style, 'transition-colors duration-300 hover:bg-white')}>{body}</SmartLink> : <div className={style}>{body}</div>}
              {row.note && <div className="pb-3 text-gris">{row.note}</div>}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
