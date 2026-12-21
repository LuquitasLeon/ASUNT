import type { Section } from '@asunt/contracts';

/** Clase que define el color profundo (--c) y el suave (--t) de cada sección. Los valores están en globals.css. */
export const sectionClass = (section: Section) => `sec sec-${section}`;
