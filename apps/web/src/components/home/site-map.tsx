import type { NavNode } from '@asunt/contracts';
import Link from 'next/link';
import { cx } from '@/lib/format';
import { sectionClass } from '@/lib/theme';
import { Reveal } from '../motion/reveal';
import { Icon } from '../ui/icons';

/** Todas las páginas del sitio a un clic, agrupadas y con el color de su sección. En el celular quedan los seis títulos. */
export function SiteMap({ navigation }: { navigation: NavNode[] }) {
  return (
    <section className="wrap pt-[clamp(2rem,3.4vw,2.8rem)] pb-[clamp(2rem,3.4vw,2.8rem)]">
      <h2 className="title-lg mb-5">Todas las secciones</h2>
      <Reveal className="grid grid-cols-2 gap-2 sm:gap-4 xl:grid-cols-3">
        {navigation.map((node) => (
          <div key={node.path} className={cx(sectionClass(node.section), 'flex flex-col overflow-hidden rounded-md bg-(--t)')}>
            <h3><Link href={node.path} className="on-dark group flex min-h-14 items-center justify-between gap-3 bg-(--c) px-3.5 text-[1.2rem] text-white sm:px-5 sm:text-[1.35rem]">{node.title}<Icon name="arrow" className="size-5 max-sm:hidden transition-transform duration-300 ease-suave group-hover:translate-x-1" /></Link></h3>
            <ul className="hidden grid-cols-[1.12fr_1fr] gap-x-3 px-5 py-3 sm:grid">
              {node.children.map((child) => <li key={child.path}><Link href={child.path} className="group flex min-h-11 items-center py-1 leading-snug font-semibold text-(--c)"><span><span className="link-draw">{child.title}</span></span></Link></li>)}
            </ul>
          </div>
        ))}
      </Reveal>
    </section>
  );
}
