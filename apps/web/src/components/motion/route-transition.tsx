'use client';

import { usePathname } from 'next/navigation';
import { useRef } from 'react';

/** Al pasar de una página a otra: un velo blanco breve y un filete que cruza bajo la cabecera. No aparece en la primera carga. */
export function RouteTransition() {
  const pathname = usePathname();
  const first = useRef(pathname);
  if (first.current === pathname) return null;
  first.current = '';
  return (
    <div key={pathname} aria-hidden="true" className="pointer-events-none fixed inset-0 z-40 [html[data-motion=off]_&]:hidden">
      <div className="route-veil absolute inset-0 bg-white" />
      <div className="route-rule absolute inset-x-0 top-[4.4rem] h-0.5 bg-azul" />
    </div>
  );
}
