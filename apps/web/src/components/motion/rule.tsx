'use client';

import { useRef } from 'react';
import { cx } from '@/lib/format';
import { useScene } from './use-gsap-scene';

/** Filete que se dibuja de izquierda a derecha al llegar a la pantalla. Es el gesto que une todo el sitio. */
export function Rule({ className }: { className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useScene(ref, ({ gsap, root }) => {
    if (root.getBoundingClientRect().top < window.innerHeight * 0.9) return;
    gsap.from(root, { scaleX: 0, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: root, start: 'top 94%', once: true } });
  });
  return <span ref={ref} aria-hidden="true" className={cx('rule block h-0.5 origin-left bg-(--c,var(--color-tinta))', className)} />;
}
