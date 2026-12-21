'use client';

import { type ReactNode, useRef } from 'react';
import { useScene } from './use-gsap-scene';

/** Hace entrar a sus hijos directos, en cadena, cuando llegan a la pantalla. */
export function Reveal({ children, className, as: Tag = 'div' }: { children: ReactNode; className?: string; as?: 'div' | 'ul' | 'ol' | 'section' }) {
  const ref = useRef<HTMLElement>(null);
  useScene(ref, ({ gsap, root }) => {
    // Lo que ya está a la vista no se esconde: evita parpadeos al cargar.
    const hidden = [...root.children].filter((child) => child.getBoundingClientRect().top > window.innerHeight * 0.92);
    if (!hidden.length) return;
    gsap.from(hidden, { y: 22, opacity: 0, duration: 0.9, ease: 'power3.out', stagger: 0.06, clearProps: 'all', scrollTrigger: { trigger: hidden[0], start: 'top 92%', once: true } });
  });
  return <Tag ref={ref as never} className={className}>{children}</Tag>;
}
