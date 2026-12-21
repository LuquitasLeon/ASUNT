import { type Block, Tone, type PageView } from '@asunt/contracts';
import Link from 'next/link';
import { cx } from '@/lib/format';
import { sectionClass } from '@/lib/theme';
import { blockId } from '../blocks/block-id';
import { BlockRenderer } from '../blocks/block-renderer';
import { Reveal } from '../motion/reveal';
import { Rule } from '../motion/rule';
import { SplitTitle } from '../motion/split-title';
import { Icon } from '../ui/icons';
import { Swell } from '../ui/swell';
import { PageIndex } from './page-index';

const INDEX_FROM = 3;
/** Estos bloques necesitan todo el ancho: su página no lleva índice lateral. */
const WIDE: Block['type'][] = ['plans', 'newsList', 'gallery'];
const isWide = (block: Block) => WIDE.includes(block.type) || (block.type === 'places' && block.kind === 'medical-center');

/** Plantilla de toda página interna. El tono sobrio aparece sin animación de entrada. */
export function PageBody({ page }: { page: PageView }) {
  const sober = page.tone === Tone.Sober;
  const isHub = page.breadcrumbs.length === 0;
  const index = page.blocks.flatMap((block, i) => ('title' in block && block.title && block.type !== 'notice' && block.type !== 'cta' ? [{ id: blockId(block.title, i), title: block.title }] : []));
  const withIndex = index.length >= INDEX_FROM && !page.blocks.some(isWide);
  return (
    <div className={sectionClass(page.section)}>
      <div className="on-dark relative overflow-hidden bg-(--c) pt-[calc(4.4rem+0.8rem)] text-white">
        <Swell />
        <div className="wrap relative">
        <nav aria-label="Ruta de navegación">
          <ol className="flex flex-wrap items-center gap-x-2">
            {[{ title: 'Inicio', path: '/' }, ...page.breadcrumbs].map((crumb) => <li key={crumb.path} className="flex items-center gap-2"><Link href={crumb.path} className="group inline-flex min-h-11 items-center"><span className="link-draw">{crumb.title}</span></Link><span aria-hidden="true">/</span></li>)}
            <li aria-current="page" className="font-semibold">{page.title}</li>
          </ol>
        </nav>
        <div className="grid items-end gap-x-12 gap-y-3 pt-[clamp(0.6rem,1.6vw,1.4rem)] pb-[clamp(1.6rem,3.4vw,2.8rem)] lg:grid-cols-[1.7fr_1fr]">
          {sober ? <h1 className="title-xl text-[clamp(2.2rem,4.8vw,4rem)]">{page.title}</h1> : <SplitTitle className="text-[clamp(2.2rem,4.8vw,4rem)]">{page.title}</SplitTitle>}
          {page.intro && <p className={cx('lead max-w-xl text-white', !sober && 'fade-in')}>{page.intro}</p>}
        </div>
        </div>
      </div>

      <div className={cx('wrap pt-[clamp(1.8rem,4vw,3rem)] pb-[clamp(3rem,7vw,5.5rem)]', withIndex && 'lg:grid lg:grid-cols-[14rem_1fr] lg:gap-x-[clamp(2.5rem,6vw,6rem)]')}>
        {withIndex && <PageIndex items={index} />}
        <div className="space-y-[clamp(2.5rem,5vw,4rem)]">
          {page.blocks.length > 0 && <BlockRenderer blocks={page.blocks} tone={page.tone} />}
          {page.children.length > 0 && (
            <nav aria-label={`Páginas de ${page.title}`}>
              {!isHub && <><Rule className="mb-4" /><h2 className="title-md mb-5">En esta sección</h2></>}
              <Reveal as="ul" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 lg:gap-4">
                {page.children.map((child) => (
                  <li key={child.path}>
                    <Link href={child.path} className="group flex h-full min-h-24 flex-col gap-1.5 rounded-md bg-(--t) p-5 transition-colors duration-300 hover:bg-(--c) hover:text-white">
                      <span className="flex items-start justify-between gap-3 text-[1.3rem] leading-tight font-semibold text-(--c) transition-colors duration-300 group-hover:text-white">{child.title}<Icon name="arrow" className="size-6 transition-transform duration-300 ease-suave group-hover:translate-x-1" /></span>
                      {child.intro && <span>{child.intro}</span>}
                    </Link>
                  </li>
                ))}
              </Reveal>
            </nav>
          )}
        </div>
      </div>
    </div>
  );
}
