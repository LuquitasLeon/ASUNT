'use client';

import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useSyncExternalStore } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

interface MotionState {
  enabled: boolean;
  toggle: () => void;
}
const MotionContext = createContext<MotionState>({ enabled: false, toggle: () => undefined });
export const useMotion = () => useContext(MotionContext);

const EVENT = 'asunt-motion-change';
/** Dónde se guarda la elección. Cambió de nombre cuando la pausa empezó a detener también la portada. */
export const MOTION_KEY = 'asunt-movimiento';
const subscribe = (notify: () => void) => {
  window.addEventListener(EVENT, notify);
  return () => window.removeEventListener(EVENT, notify);
};
const read = () => document.documentElement.dataset.motion !== 'off';

/** Único interruptor de animaciones del sitio. Todo componente animado consulta `useMotion`. */
export function MotionProvider({ children }: { children: ReactNode }) {
  const enabled = useSyncExternalStore(subscribe, read, () => false);

  const toggle = useCallback(() => {
    const next = read() ? 'off' : 'on';
    document.documentElement.dataset.motion = next;
    try { localStorage.setItem(MOTION_KEY, next); } catch { /* sin almacenamiento: dura esta visita */ }
    window.dispatchEvent(new Event(EVENT));
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const lenis = new Lenis({ lerp: 0.12, anchors: { offset: -96 } });
    lenis.on('scroll', ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, [enabled]);

  return <MotionContext value={useMemo(() => ({ enabled, toggle }), [enabled, toggle])}>{children}</MotionContext>;
}
