'use client';

import { OpeningHours, type OpeningStatus, type WeeklyHours } from '@asunt/contracts';
import { useEffect, useState } from 'react';
import { cx } from '@/lib/format';
import { Icon } from './icons';

/** Reloj compartido que avanza cada medio minuto; null hasta que corre en el navegador. */
export function useNow(): Date | null {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const timer = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(timer);
  }, []);
  return now;
}

const PILL: Record<OpeningStatus['state'], string> = {
  open: 'bg-abierto text-white',
  soon: 'bg-[#ffe1a1] text-[#573800]',
  closed: 'bg-[#e6ebee] text-gris',
};

/** Abierto, por cerrar o cerrado: cada estado con su color, su ícono y su texto, para que no dependa solo del color. */
export function StatusPill({ status, className }: { status: OpeningStatus; className?: string }) {
  return (
    <span data-state={status.state} className={cx('inline-flex min-h-7 items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[0.93rem] leading-tight font-semibold', PILL[status.state], className)}>
      {status.state === 'open' && <span className="pulse-dot size-2 shrink-0 rounded-full bg-white" aria-hidden="true" />}
      {status.state === 'soon' && <Icon name="clock" className="size-4" />}
      {status.state === 'closed' && <Icon name="lock" className="size-4" />}
      {status.state === 'closed' ? `Cerrado. ${status.label}` : status.label}
    </span>
  );
}

export function LiveStatus({ hours, className }: { hours: WeeklyHours; className?: string }) {
  const now = useNow();
  return <span className="inline-flex min-h-7 items-center">{now && <StatusPill status={OpeningHours.from(hours).statusAt(now)} className={className} />}</span>;
}
