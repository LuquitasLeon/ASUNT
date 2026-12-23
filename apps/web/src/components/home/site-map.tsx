import type { NavNode } from '@asunt/contracts';
import Link from 'next/link';
import { cx } from '@/lib/format';
import { sectionClass } from '@/lib/theme';
import { Icon } from '../ui/icons';

/** Todas las páginas del sitio, agrupadas en desplegables con el color de su sección. Funciona sin JavaScript. */
export function SiteMap({ navigation }: { navigation: NavNode[] }) {
  return (
    <section aria-labelledby="todas-las-secciones" className="wrap py-[clamp(2rem,3.4vw,2.8rem)]">
      <h2 id="todas-las-secciones" className="title-lg mb-5">Todas las secciones</h2>
      <div className="grid items-start gap-2.5 sm:grid-cols-2 sm:gap-4 xl:grid-cols-3">
        {navigation.map((node) => (
          <details key={node.path} className={cx(sectionClass(node.section), 'fold group/f overflow-hidden rounded-md bg-(--t)')}>
            <summary className="on-dark flex min-h-16 cursor-pointer list-none items-center justify-between gap-3 bg-(--c) px-5 py-2 text-white [&::-webkit-details-marker]:hidden">
              <span>
                <span className="block font-display text-[1.35rem] leading-tight">{node.title}</span>
                <span className="text-[0.95rem] text-white/85">{node.children.length} {node.children.length === 1 ? 'página' : 'páginas'}</span>
              </span>
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-white/15 transition-colors group-hover/f:bg-white/30"><Icon name="chevron" className="size-5 transition-transform duration-300 group-open/f:rotate-180" /></span>
            </summary>
            <ul className="grid gap-x-3 px-5 pt-2 pb-4 sm:grid-cols-[1.12fr_1fr]">
              <li className="sm:col-span-2"><Link href={node.path} className="group flex min-h-11 items-center gap-2 font-semibold text-(--c)"><span className="link-draw">Todo en {node.title}</span><Icon name="arrow" className="size-4.5 transition-transform duration-300 ease-suave group-hover:translate-x-1" /></Link></li>
              {node.children.map((child) => <li key={child.path}><Link href={child.path} className="group flex min-h-11 items-center py-1 leading-snug text-(--c)"><span><span className="link-draw">{child.title}</span></span></Link></li>)}
            </ul>
          </details>
        ))}
      </div>
    </section>
  );
}
