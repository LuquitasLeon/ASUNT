'use client';

import type { PlaceModel } from '@asunt/contracts';
import { gsap } from 'gsap';
import { type CSSProperties, type KeyboardEvent, type PointerEvent, useCallback, useEffect, useRef, useState } from 'react';
import { cx } from '@/lib/format';
import { MOTION_KEY, useMotion } from '../motion/motion-provider';
import { Icon } from '../ui/icons';
import { SlideStage, type StageSlide } from './slide-stage';

const DURATION = 8;

/**
 * Portada del inicio. Pasa sola cada 8 segundos, también si el sistema pide menos movimiento: en ese caso
 * cambia sin animación. Se detiene si la persona eligió "Pausar animaciones" en el pie del sitio,
 * mientras se recorre con el teclado o con la pestaña oculta. El mouse encima no la frena.
 */
export function HeroCarousel({ slides, places }: { slides: StageSlide[]; places: PlaceModel[] }) {
  const { enabled: motion } = useMotion();
  const root = useRef<HTMLElement>(null);
  const [index, setIndex] = useState(0);
  const [holding, setHolding] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [optedOut, setOptedOut] = useState(false);
  // Pausa elegida con el botón del medio. Arranca en falso igual en el servidor y en el navegador, así no parpadea al cargar.
  const [paused, setPaused] = useState(false);
  // Diapositiva que ya está en pantalla: la entrada se anima solo cuando cambia, nunca al cargar la página.
  const shown = useRef(0);
  const touch = useRef<number | null>(null);
  const fill = useRef<HTMLSpanElement>(null);
  const elapsed = useRef(0);
  const count = slides.length;
  const stopped = paused || optedOut;
  const running = !stopped && !holding && !hidden && count > 1;
  // Reanudar desde el botón vale también si la pausa vino del pie de página, pero solo para esta portada.
  const toggle = () => {
    if (stopped) { setPaused(false); setOptedOut(false); } else setPaused(true);
  };

  const go = useCallback((next: number) => setIndex(((next % count) + count) % count), [count]);

  // Solo la pausa elegida en el sitio detiene el pase; la preferencia del sistema solo quita el movimiento.
  useEffect(() => {
    try { setOptedOut(localStorage.getItem(MOTION_KEY) === 'off'); } catch { setOptedOut(false); }
  }, [motion]);

  // El tiempo de cada diapositiva corre en JavaScript, así no depende de las animaciones CSS.
  useEffect(() => {
    elapsed.current = 0;
    if (fill.current) fill.current.style.transform = 'scaleX(0)';
  }, [index]);
  useEffect(() => {
    if (!running) return;
    let last = performance.now();
    let frame = 0;
    const tick = (time: number) => {
      elapsed.current += time - last;
      last = time;
      const progress = Math.min(1, elapsed.current / (DURATION * 1000));
      if (fill.current) fill.current.style.transform = `scaleX(${progress})`;
      if (progress >= 1) go(index + 1);
      else frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [running, index, go]);
  // Si el pase está detenido por la preferencia del sitio, la barra de la diapositiva actual queda llena.
  useEffect(() => {
    if (optedOut && fill.current) fill.current.style.transform = 'scaleX(1)';
  }, [optedOut, index]);

  useEffect(() => {
    const onVisibility = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  // Entrada de cada diapositiva: el arco se abre desde abajo, como el sol que sale, y después llegan el texto y las tarjetas.
  useEffect(() => {
    if (shown.current === index) return;
    shown.current = index;
    const slide = root.current?.querySelector<HTMLElement>(`[data-slide="${index}"]`);
    if (!motion || !slide) return;
    const find = (selector: string) => slide.querySelectorAll<HTMLElement>(selector);
    const timeline = gsap.timeline({ defaults: { ease: 'power3.out' } })
      .fromTo(find('[data-arch]'), { clipPath: 'circle(0% at 50% 100%)' }, { clipPath: 'circle(150% at 50% 100%)', duration: 1.15, ease: 'power3.inOut' })
      .fromTo(find('[data-photo]'), { scale: 1.18 }, { scale: 1, duration: 1.6 }, 0)
      .fromTo(find('[data-line]'), { y: 34, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, stagger: 0.08 }, 0.15)
      .fromTo(find('[data-card]'), { y: 28, scale: 0.88, opacity: 0 }, { y: 0, scale: 1, opacity: 1, duration: 0.7, stagger: 0.12, ease: 'back.out(1.6)' }, 0.6);
    return () => { timeline.progress(1).kill(); };
  }, [index, motion]);

  const onPointerMove = (event: PointerEvent<HTMLElement>) => {
    if (!motion || event.pointerType !== 'mouse' || !root.current) return;
    const box = root.current.getBoundingClientRect();
    root.current.style.setProperty('--mx', String(((event.clientX - box.left) / box.width - 0.5) * 2));
    root.current.style.setProperty('--my', String(((event.clientY - box.top) / box.height - 0.5) * 2));
  };
  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if ((event.target as HTMLElement).closest('input, textarea')) return;
    if (event.key === 'ArrowRight') { event.preventDefault(); go(index + 1); }
    if (event.key === 'ArrowLeft') { event.preventDefault(); go(index - 1); }
  };

  if (!count) return null;
  const current = slides[index]!;
  return (
    <section
      ref={root}
      aria-roledescription="carrusel"
      aria-label="Destacados de ASUNT"
      onKeyDown={onKeyDown}
      onPointerMove={onPointerMove}
      onPointerLeave={() => { root.current?.style.setProperty('--mx', '0'); root.current?.style.setProperty('--my', '0'); }}
      onFocus={(e) => e.target.matches(':focus-visible') && setHolding(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setHolding(false)}
      onPointerDown={(e) => { if (e.pointerType !== 'mouse') touch.current = e.clientX; }}
      onPointerUp={(e) => { if (touch.current === null) return; const dx = e.clientX - touch.current; touch.current = null; if (Math.abs(dx) > 50) go(index + (dx < 0 ? 1 : -1)); }}
      data-playing={running}
      className="on-dark relative flex flex-col overflow-hidden pt-[4.4rem] text-white transition-colors duration-700 lg:min-h-[clamp(32rem,78svh,48rem)]"
      style={{ backgroundColor: `var(--color-${current.color})`, '--slide': `var(--color-${current.color})` } as CSSProperties}
    >
      <h1 className="sr-only">ASUNT, Acción Social de la Universidad Nacional de Tucumán</h1>
      <svg aria-hidden="true" viewBox="0 0 900 400" preserveAspectRatio="xMaxYMax slice" className="depth-1 pointer-events-none absolute inset-0 size-full fill-white"><path opacity="0.06" d="M0 400C150 210 330 190 520 250s290 10 380-140v290z" /><path opacity="0.07" d="M210 400c120-130 260-140 400-90s220 0 290-90v180z" /></svg>

      <div className="relative grid grow items-center" aria-live={running ? 'off' : 'polite'}>
        {slides.map((slide, i) => (
          <div
            key={slide.id}
            data-slide={i}
            role="group"
            aria-roledescription="diapositiva"
            aria-label={`${i + 1} de ${count}: ${slide.title}`}
            aria-hidden={i !== index}
            inert={i !== index}
            className={cx('col-start-1 row-start-1 transition-[opacity,visibility] duration-500', i === index ? 'visible z-10 opacity-100' : 'invisible opacity-0')}
            style={{ '--slide': `var(--color-${slide.color})` } as CSSProperties}
          >
            <SlideStage slide={slide} places={places} priority={i === 0} />
          </div>
        ))}
      </div>

      {count > 1 && (
        <div className="wrap relative z-20 flex flex-wrap items-center gap-x-6 gap-y-2 pb-10 lg:pb-11">
          <ol className="flex grow items-center gap-1.5 sm:gap-2" aria-label="Elegir diapositiva">
            {slides.map((slide, i) => (
              <li key={slide.id} className="max-w-28 grow">
                <button type="button" onClick={() => go(i)} aria-current={i === index ? 'true' : undefined} className="group flex h-11 w-full items-center">
                  <span className="sr-only">{`Ir a la diapositiva ${i + 1}: ${slide.title}`}</span>
                  <span aria-hidden="true" className="h-1.5 w-full overflow-hidden rounded-full bg-white/30 transition-colors group-hover:bg-white/50">
                    {i < index && <span className="block size-full bg-white/70" />}
                    {i === index && <span ref={fill} className="block size-full origin-left bg-white" style={{ transform: 'scaleX(0)' }} />}
                  </span>
                </button>
              </li>
            ))}
          </ol>
          <p className="text-[0.95rem] font-semibold tabular-nums" aria-hidden="true">{index + 1} / {count}</p>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => go(index - 1)} className="grid size-12 place-items-center rounded-full bg-white/15 transition-colors hover:bg-white/30"><Icon name="arrow" className="size-5 rotate-180" /><span className="sr-only">Diapositiva anterior</span></button>
            <button type="button" onClick={toggle} data-pause className="grid size-12 place-items-center rounded-full bg-white text-azul transition-transform hover:scale-105"><Icon name={stopped ? 'play' : 'pause'} className="size-5" /><span className="sr-only">{stopped ? 'Reanudar el pase de diapositivas' : 'Pausar el pase de diapositivas'}</span></button>
            <button type="button" onClick={() => go(index + 1)} className="grid size-12 place-items-center rounded-full bg-white/15 transition-colors hover:bg-white/30"><Icon name="arrow" className="size-5" /><span className="sr-only">Diapositiva siguiente</span></button>
          </div>
        </div>
      )}
    </section>
  );
}
