'use client';

import { useId, useState } from 'react';
import { cx } from '@/lib/format';
import { Icon } from '../ui/icons';
import type { BlockProps } from './block-renderer';
import { BlockTitle } from './block-title';

/** Requisitos que se pueden ir tildando mientras juntás los papeles. */
export function ChecklistBlock({ block }: BlockProps<'checklist'>) {
  const id = useId();
  const [done, setDone] = useState<ReadonlySet<number>>(new Set());
  const left = block.items.length - done.size;
  const toggle = (index: number) => setDone((current) => { const next = new Set(current); if (!next.delete(index)) next.add(index); return next; });
  return (
    <>
      <BlockTitle>{block.title}</BlockTitle>
      {block.intro && <p className="-mt-3 mb-5 max-w-2xl text-gris">{block.intro}</p>}
      <ul className="max-w-3xl border-t border-linea">
        {block.items.map((item, i) => (
          <li key={i} className="border-b border-linea">
            <label htmlFor={`${id}-${i}`} className="flex items-start gap-4 py-4 has-focus-visible:outline-3 has-focus-visible:outline-celeste">
              <input id={`${id}-${i}`} type="checkbox" checked={done.has(i)} onChange={() => toggle(i)} className="sr-only" />
              <span className={cx('mt-0.5 grid size-6 shrink-0 place-items-center rounded-[3px] border transition-colors duration-300', done.has(i) ? 'border-azul bg-azul text-white' : 'border-gris')} aria-hidden="true">{done.has(i) && <Icon name="check" className="size-4" strokeWidth={3} />}</span>
              <span className={cx('transition-colors duration-300', done.has(i) && 'text-gris')}>{item}</span>
            </label>
          </li>
        ))}
      </ul>
      <p aria-live="polite" className="mt-3 text-gris">{left === 0 ? 'Documentación completa.' : done.size > 0 ? `Falta${left === 1 ? '' : 'n'} ${left}` : 'Marcá lo que ya tenés para llevar el control.'}</p>
    </>
  );
}
