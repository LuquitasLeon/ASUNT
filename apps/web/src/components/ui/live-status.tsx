'use client';

import { OpeningHours, type WeeklyHours } from '@asunt/contracts';
import { useEffect, useState } from 'react';
import { cx } from '@/lib/format';

/** Reloj compartido que avanza cada minuto; null hasta que corre en el navegador. */
export function useNow(): Date | null {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const timer = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(timer);
  }, []);
  return now;
}

export function LiveStatus({ hours, className }: { hours: WeeklyHours; className?: string }) {
  const now = useNow();
  const status = now && OpeningHours.from(hours).statusAt(now);
  return (
    <span className={cx('inline-flex min-h-7 items-center gap-2', status?.open ? 'font-semibold text-abierto' : 'text-gris', className)}>
      {status && <><span className={cx('size-2 rounded-full', status.open ? 'bg-abierto' : 'border border-gris')} aria-hidden="true" />{status.label}</>}
    </span>
  );
}
