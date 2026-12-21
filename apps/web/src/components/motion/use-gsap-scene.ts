'use client';

import { useGSAP } from '@gsap/react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { RefObject } from 'react';
import { useMotion } from './motion-provider';

gsap.registerPlugin(useGSAP, ScrollTrigger);

export interface SceneTools {
  gsap: typeof gsap;
  /** Busca solo dentro de la escena. */
  all: (selector: string) => HTMLElement[];
  root: HTMLElement;
}

/**
 * Base de toda animación con scroll. Si la persona pausó el movimiento la escena no se crea,
 * y al salir de la página se limpia sola.
 */
export function useScene(ref: RefObject<HTMLElement | null>, build: (tools: SceneTools) => void | (() => void), dependencies: unknown[] = []) {
  const { enabled } = useMotion();
  useGSAP(
    () => {
      const root = ref.current;
      if (!enabled || !root) return;
      return build({ gsap, root, all: (selector) => gsap.utils.toArray<HTMLElement>(selector, root) });
    },
    { scope: ref, dependencies: [enabled, ...dependencies], revertOnUpdate: true },
  );
}
