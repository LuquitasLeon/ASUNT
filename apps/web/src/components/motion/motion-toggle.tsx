'use client';

import { useMotion } from './motion-provider';

export function MotionToggle({ className = '' }: { className?: string }) {
  const { enabled, toggle } = useMotion();
  return (
    <button type="button" onClick={toggle} aria-pressed={!enabled} className={`inline-flex min-h-11 items-center gap-3 rounded-[3px] border border-current px-4 ${className}`}>
      <svg viewBox="0 0 20 20" className="size-3.5 fill-current" aria-hidden="true">
        {enabled ? <path d="M4 3h4v14H4zM12 3h4v14h-4z" /> : <path d="M5 2.5v15l12-7.5z" />}
      </svg>
      {enabled ? 'Pausar animaciones' : 'Animaciones en pausa'}
    </button>
  );
}
