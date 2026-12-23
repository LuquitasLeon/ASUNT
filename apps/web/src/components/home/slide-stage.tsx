'use client';

import { nextAgenda, OpeningHours, PlaceKind, type PlaceModel, SlideKind, type SlideModel } from '@asunt/contracts';
import Image from 'next/image';
import type { ReactNode } from 'react';
import { cx, formatDate, isExternal } from '@/lib/format';
import { Icon, type IconName } from '../ui/icons';
import { useNow } from '../ui/live-status';
import { SmartLink } from '../ui/smart-link';
import { PhoneMockup } from './phone-mockup';

/** Diapositiva lista para mostrar: la noticia y los folletos ya vienen resueltos desde el servidor. */
export interface StageSlide extends SlideModel {
  date?: string;
  flyers?: string[];
}

const EYEBROW: Record<SlideKind, string> = {
  [SlideKind.Photo]: 'ASUNT',
  [SlideKind.App]: 'App de ASUNT',
  [SlideKind.Live]: 'Hoy en los centros',
  [SlideKind.News]: 'Noticia',
  [SlideKind.Benefits]: 'Beneficios',
};

/**
 * Una diapositiva: el texto a un lado y, al otro, la foto dentro de un arco con el sol del logo detrás.
 * Las tarjetas flotan encima y se mueven a distinta profundidad que la foto.
 */
export function SlideStage({ slide, places, priority, heading: Heading = 'h2' }: { slide: StageSlide; places: PlaceModel[]; priority: boolean; heading?: 'h1' | 'h2' }) {
  return (
    <div className="wrap grid items-center gap-x-12 gap-y-4 pt-4 pb-4 lg:grid-cols-[1fr_1.08fr] lg:pt-3 lg:pb-2">
      <div className="order-2 lg:order-1">
        <p data-line className="mb-3 inline-flex min-h-8 items-center gap-2 rounded-full bg-white/15 px-3 text-[0.95rem] font-semibold"><Icon name="sparkle" className="size-4 text-sol" />{slide.date ? formatDate(slide.date) : EYEBROW[slide.kind]}</p>
        <Heading data-line className="max-w-[17ch] font-display text-[clamp(1.7rem,3.3vw,3.2rem)] leading-[1.06] text-balance">{slide.title}</Heading>
        {slide.text && <p data-line className="mt-2 max-w-lg text-[1.05rem] leading-snug text-white/90 sm:mt-3 sm:text-xl lg:text-lg xl:text-xl">{slide.text}</p>}
        <div data-line className="mt-4 sm:mt-6">
          <SmartLink href={slide.ctaHref} className="group inline-flex min-h-14 items-center gap-3 rounded-md bg-white px-6 text-lg font-semibold text-tinta shadow-[0_12px_30px_-12px_rgb(0_0_0/0.5)] transition-colors duration-300 hover:bg-sol">
            {slide.ctaLabel}<Icon name={isExternal(slide.ctaHref) ? 'external' : 'arrow'} className="size-5 transition-transform duration-300 ease-suave group-hover:translate-x-1" />
          </SmartLink>
        </div>
      </div>
      <div className="relative order-1 h-[10.5rem] sm:h-[17rem] lg:order-2 lg:h-[clamp(17rem,40svh,30rem)]">
        <span aria-hidden="true" className="depth-1 absolute top-[4%] left-[6%] aspect-square w-[34%] max-w-56 rounded-full bg-sol sm:left-[2%] lg:w-[30%]" />
        <div data-arch className="depth-2 absolute inset-y-0 right-0 w-[84%] overflow-hidden rounded-t-[999px] rounded-b-2xl bg-white/15 sm:w-[80%]">
          {slide.imageUrl && <Image data-photo src={slide.imageUrl} alt={slide.imageAlt ?? ''} fill priority={priority} sizes="(min-width: 64rem) 46vw, 84vw" className="object-cover" />}
          <svg aria-hidden="true" viewBox="0 0 900 200" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-[22%] w-full fill-(--slide) opacity-80"><path d="M0 200V120C170 40 330 40 500 90s290 50 400-30v140z" /></svg>
        </div>
        <Overlay slide={slide} places={places} />
      </div>
    </div>
  );
}

function Overlay({ slide, places }: { slide: StageSlide; places: PlaceModel[] }) {
  if (slide.kind === SlideKind.App) {
    return (
      <>
        <div data-card className="depth-3 absolute bottom-[-4%] left-0 sm:bottom-[-10%]"><div className="bob"><div className="origin-bottom-left max-sm:scale-[0.62]"><PhoneMockup /></div></div></div>
        {slide.highlights[0] && <FloatCard className="top-[8%] right-[2%] max-sm:hidden" icon="check" index={1}>{slide.highlights[0]}</FloatCard>}
        {slide.highlights[1] && <FloatCard className="right-[6%] bottom-[10%]" icon="order" index={2}>{slide.highlights[1]}</FloatCard>}
      </>
    );
  }
  if (slide.kind === SlideKind.Live) return <LiveCards places={places} extra={slide.highlights[0]} />;
  if (slide.kind === SlideKind.Benefits) {
    return (
      <>
        {slide.flyers?.length ? (
          <div data-card className="depth-3 absolute bottom-[4%] left-0 flex sm:left-[2%]" aria-hidden="true">
            {slide.flyers.slice(0, 3).map((src, i) => <Image key={src} src={src} alt="" width={180} height={180} className="-ml-6 size-20 rounded-md border-4 border-white object-cover shadow-xl first:ml-0 sm:-ml-8 sm:size-32" style={{ rotate: `${(i - 1) * 9}deg`, translate: `0 ${i === 1 ? -14 : 0}px` }} />)}
          </div>
        ) : null}
        {slide.highlights[0] && <FloatCard className="top-[10%] right-[2%]" icon="card" index={1}>{slide.highlights[0]}</FloatCard>}
      </>
    );
  }
  if (slide.kind === SlideKind.News) {
    return <FloatCard className="bottom-[8%] left-0" icon="sparkle" index={0}>Lo último de ASUNT</FloatCard>;
  }
  const spots = ['bottom-[10%] left-0', 'top-[10%] right-[2%] max-sm:hidden', 'right-[8%] bottom-[-4%] max-sm:hidden'];
  return <>{slide.highlights.slice(0, 3).map((text, i) => <FloatCard key={text} className={spots[i]!} icon="check" index={i}>{text}</FloatCard>)}</>;
}

/** Datos reales del momento: cuántas especialidades atienden hoy y cuántos lugares están abiertos. */
function LiveCards({ places, extra }: { places: PlaceModel[]; extra?: string }) {
  const now = useNow();
  const people = places.filter((p) => p.kind === PlaceKind.MedicalCenter).flatMap((p) => p.practitioners);
  const agenda = now && nextAgenda(people, now);
  const open = now ? places.filter((p) => p.kind !== PlaceKind.Office && OpeningHours.from(p.hours).isOpenAt(now)).length : null;
  const when = !agenda ? '' : agenda.offset === 0 ? 'atienden hoy' : agenda.offset === 1 ? 'atienden mañana' : 'atienden el próximo día hábil';
  return (
    <>
      {agenda && <FloatCard className="bottom-[8%] left-0" icon="stethoscope" index={0}><strong className="font-display text-2xl leading-none">{agenda.entries.length}</strong> especialidades {when}</FloatCard>}
      {open !== null && (
        <FloatCard className="top-[8%] right-[2%]" index={1} icon={open ? undefined : 'lock'}>
          {open > 0 ? <><span className="pulse-dot size-2.5 rounded-full bg-abierto" aria-hidden="true" /><span><strong>{open}</strong> {open === 1 ? 'lugar abierto' : 'lugares abiertos'} ahora</span></> : 'Ahora está todo cerrado'}
        </FloatCard>
      )}
      {extra && <FloatCard className="right-[8%] bottom-[-4%] max-sm:hidden" icon="check" index={2}>{extra}</FloatCard>}
    </>
  );
}

function FloatCard({ children, icon, className, index }: { children: ReactNode; icon?: IconName; className: string; index: number }) {
  return (
    <div data-card className={cx('depth-3 absolute z-10', className)}>
      <div className="bob flex max-w-[15rem] items-center gap-2.5 rounded-xl bg-white px-3 py-2 text-[0.95rem] leading-tight font-semibold text-tinta shadow-[0_18px_40px_-14px_rgb(0_0_0/0.5)] sm:px-4 sm:py-3 sm:text-base" style={{ '--i': index } as React.CSSProperties}>
        {icon && <span className="grid size-8 shrink-0 place-items-center rounded-full bg-(--slide) text-white"><Icon name={icon} className="size-4.5" /></span>}
        {children}
      </div>
    </div>
  );
}
