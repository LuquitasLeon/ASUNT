'use client';

import { DAY_NAMES, nextAgenda, type PlaceModel } from '@asunt/contracts';
import { gsap } from 'gsap';
import { useMemo, useRef, useState } from 'react';
import { useMotion } from '../motion/motion-provider';
import { HourChart } from '../ui/hour-chart';
import { Icon } from '../ui/icons';
import { useNow } from '../ui/live-status';
import { AgendaBoard } from './agenda-dialog';

const VISIBLE = 8;

/**
 * Especialidades de los tres centros con su horario de hoy; si ya no hay atención, las del próximo día.
 * "Ver todos los horarios" agranda el cuadro hasta una ventana con la semana completa.
 */
export function TodaySpecialists({ centers }: { centers: PlaceModel[] }) {
  const now = useNow();
  const { enabled: motion } = useMotion();
  const card = useRef<HTMLElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const people = useMemo(() => centers.flatMap((center) => center.practitioners), [centers]);
  const agenda = now && nextAgenda(people, now);
  const title = !agenda ? 'Especialistas' : agenda.offset === 0 ? 'Hoy atienden' : agenda.offset === 1 ? 'Mañana atienden' : `El ${DAY_NAMES[agenda.day].toLowerCase()} atienden`;

  // El cuadro "crece" hasta la ventana: se mide dónde estaba y la ventana sale desde ese lugar.
  const expand = () => {
    const panel = dialog.current;
    if (!panel) return;
    setOpen(true);
    panel.showModal();
    const from = card.current?.getBoundingClientRect();
    if (!motion || !from) return;
    const to = panel.getBoundingClientRect();
    gsap.fromTo(panel, { x: from.left - to.left, y: from.top - to.top, scaleX: from.width / to.width, scaleY: from.height / to.height, transformOrigin: '0 0' }, { x: 0, y: 0, scaleX: 1, scaleY: 1, duration: 0.6, ease: 'power3.inOut', clearProps: 'transform' });
    gsap.fromTo(panel.children, { opacity: 0 }, { opacity: 1, duration: 0.35, delay: 0.35 });
  };
  const close = () => dialog.current?.close();

  return (
    <>
    <section ref={card} aria-labelledby="hoy-atienden" className="sm:min-h-[29rem] max-sm:min-h-[25rem] max-sm:[&_li:nth-child(n+6)]:hidden">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-6"><h2 id="hoy-atienden" className="title-md">{title}</h2><p className="text-gris">Horario habitual de los tres centros</p></div>
      {agenda && (
        <HourChart
          now={agenda.offset === 0 ? now : null}
          rows={agenda.entries.slice(0, VISIBLE).map((entry) => ({ key: entry.specialty, label: entry.specialty, ranges: entry.ranges, href: `/prestaciones/centros-medicos?especialidad=${encodeURIComponent(entry.specialty)}` }))}
        />
      )}
      <button type="button" onClick={expand} className="mt-4 inline-flex min-h-12 items-center gap-2.5 rounded-md bg-petroleo px-5 font-semibold text-white transition-colors duration-300 hover:bg-tinta">
        <Icon name="expand" className="size-5" />Ver todos los horarios{agenda && agenda.entries.length > VISIBLE && ` (${agenda.entries.length} especialidades)`}
      </button>
    </section>
    <dialog ref={dialog} onClose={() => setOpen(false)} onClick={(event) => event.target === dialog.current && close()} aria-label="Horarios de especialistas" className="m-auto h-[min(92svh,62rem)] max-h-none w-[min(96vw,74rem)] max-w-none overflow-hidden rounded-xl bg-white p-0 text-tinta backdrop:bg-tinta/60 max-sm:h-dvh max-sm:w-screen max-sm:rounded-none">
        {open && <AgendaBoard centers={centers} now={now} onClose={close} />}
      </dialog>
    </>
  );
}
