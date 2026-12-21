'use client';

import type { NavNode } from '@asunt/contracts';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { cx } from '@/lib/format';
import { sectionClass } from '@/lib/theme';
import { MotionToggle } from '../motion/motion-toggle';
import { Icon } from '../ui/icons';
import { Logo } from '../ui/logo';
import { SmartLink } from '../ui/smart-link';
import { MobileBar } from './mobile-bar';
import { SearchDialog } from './search-dialog';
import { SEARCH_EVENT } from './search-trigger';

const isIn = (pathname: string, path: string) => pathname === path || pathname.startsWith(`${path}/`);

function BranchList({ nodes, onNavigate }: { nodes: NavNode[]; onNavigate: () => void }) {
  return nodes.map((node) => (
    <li key={node.path} className="break-inside-avoid pb-2">
      <Link href={node.path} onClick={onNavigate} className="group inline-flex min-h-10 items-center text-[1.05rem] font-semibold"><span className="link-draw">{node.title}</span></Link>
      {node.children.length > 0 && <ul className="mb-2 border-l border-linea pl-4">{node.children.map((child) => <li key={child.path}><Link href={child.path} onClick={onNavigate} className="group inline-flex min-h-9 items-center"><span className="link-draw">{child.title}</span></Link></li>)}</ul>}
    </li>
  ));
}

export function Header({ navigation, appUrl }: { navigation: NavNode[]; appUrl: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState<string | null>(null);
  const [searching, setSearching] = useState(false);
  const header = useRef<HTMLElement>(null);
  const menu = useRef<HTMLDialogElement>(null);
  const hover = useRef<ReturnType<typeof setTimeout>>(undefined);

  const close = () => { setOpen(null); menu.current?.close(); };
  useEffect(close, [pathname]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(null);
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); setSearching(true); }
    };
    const onPointer = (event: PointerEvent) => { if (!header.current?.contains(event.target as Node)) setOpen(null); };
    const onSearch = () => setSearching(true);
    window.addEventListener(SEARCH_EVENT, onSearch);
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onPointer);
    return () => { window.removeEventListener(SEARCH_EVENT, onSearch); window.removeEventListener('keydown', onKey); window.removeEventListener('pointerdown', onPointer); };
  }, []);

  // El mouse abre con una pausa mínima, para no disparar paneles al pasar de largo.
  const intent = (value: string | null, delay: number) => { clearTimeout(hover.current); hover.current = setTimeout(() => setOpen(value), delay); };

  return (
    <header ref={header} className="fixed inset-x-0 top-0 z-50" onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(null); }}>
      <span aria-hidden="true" onPointerDown={() => setOpen(null)} className={cx('fixed inset-0 -z-10 bg-tinta/45 transition-opacity duration-300', open ? 'opacity-100' : 'pointer-events-none opacity-0')} />
      <div className="border-b border-linea bg-white" onPointerLeave={(event) => event.pointerType === 'mouse' && intent(null, 220)}>
        <div data-bar className="wrap flex h-[4.4rem] items-center gap-1 sm:gap-2">
          <Link href="/" aria-label="ASUNT, ir al inicio" className="mr-auto shrink-0 py-1"><Logo /></Link>

          <nav aria-label="Principal" className="hidden h-full xl:block">
            <ul className="flex h-full">
              {navigation.map((node) => {
                const id = `menu${node.path.replaceAll('/', '-')}`;
                const expanded = open === node.path;
                const here = isIn(pathname, node.path);
                return (
                  <li key={node.path} className={sectionClass(node.section)} onPointerEnter={(event) => event.pointerType === 'mouse' && intent(node.children.length ? node.path : null, open ? 60 : 140)}>
                    <button type="button" aria-expanded={expanded} aria-controls={id} onClick={() => { clearTimeout(hover.current); setOpen(expanded ? null : node.path); }} className="relative flex h-full items-center px-3 whitespace-nowrap">
                      {node.title}
                      <span aria-hidden="true" className={cx('absolute inset-x-3 -bottom-px h-0.5 origin-left bg-(--c) transition-transform duration-400 ease-suave', expanded || here ? 'scale-x-100' : 'scale-x-0')} />
                    </button>
                    <div id={id} inert={!expanded} className={cx(sectionClass(node.section), 'absolute inset-x-0 top-full border-t-4 border-(--c) bg-(--t) duration-300 ease-suave', expanded ? 'visible opacity-100 transition-opacity' : 'invisible opacity-0 transition-[opacity,visibility]')}>
                      <div className="wrap grid max-h-[calc(100svh-5rem)] grid-cols-[1fr_3fr] gap-10 overflow-auto py-10">
                        <Link href={node.path} onClick={close} className="group title-md self-start"><span className="link-draw">Todo en {node.title}</span></Link>
                        <ul className="columns-3 gap-10 border-l border-(--c) pl-10"><BranchList nodes={node.children} onNavigate={close} /></ul>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </nav>

          <button type="button" onClick={() => setSearching(true)} aria-label="Buscar en el sitio" className="hidden size-11 shrink-0 place-items-center rounded-[3px] hover:bg-niebla md:grid"><Icon name="search" /></button>
          <Link href="/prestaciones/emergencias" className="hidden min-h-11 shrink-0 items-center rounded-[3px] bg-alerta px-4 font-semibold text-white transition-colors duration-300 hover:bg-tinta md:flex">Emergencias</Link>
          <SmartLink href={appUrl} className="flex min-h-11 shrink-0 items-center rounded-[3px] bg-azul px-4 font-semibold whitespace-nowrap text-white transition-colors duration-300 hover:bg-tinta">Entrar a la app</SmartLink>
          <button type="button" onClick={() => menu.current?.showModal()} aria-label="Abrir el menú" className="hidden size-11 shrink-0 place-items-center rounded-[3px] hover:bg-niebla md:grid xl:hidden"><Icon name="menu" /></button>
        </div>
      </div>

      <MobileBar onSearch={() => setSearching(true)} onMenu={() => menu.current?.showModal()} />

      <dialog ref={menu} aria-label="Menú" data-lenis-prevent className="h-dvh w-screen overflow-y-auto bg-white xl:hidden">
        <div className="wrap sticky top-0 z-10 flex h-[4.4rem] items-center justify-between border-b border-linea bg-white"><Logo /><button type="button" onClick={close} aria-label="Cerrar el menú" className="grid size-11 place-items-center rounded-[3px] hover:bg-niebla"><Icon name="close" /></button></div>
        <nav aria-label="Menú móvil" className="wrap pb-8">
          {navigation.map((node) => (
            <details key={node.path} name="menu-movil" open={isIn(pathname, node.path)} className={cx(sectionClass(node.section), 'group/d mt-2 overflow-hidden rounded-md bg-(--t)')}>
              <summary className="title-md flex min-h-16 items-center justify-between gap-3 bg-(--c) px-4 text-white">{node.title}<Icon name="chevron" className="size-5 transition-transform duration-300 group-open/d:rotate-180" /></summary>
              <ul className="px-4 pt-2 pb-4"><li><Link href={node.path} onClick={close} className="mb-1 inline-flex min-h-11 items-center text-enlace underline underline-offset-4">Todo en {node.title}</Link></li><BranchList nodes={node.children} onNavigate={close} /></ul>
            </details>
          ))}
          <SmartLink href={appUrl} className="my-6 flex min-h-13 items-center justify-center rounded-[3px] bg-azul font-semibold text-white">Entrar a la app</SmartLink>
          <MotionToggle />
        </nav>
      </dialog>
      <SearchDialog open={searching} onClose={() => setSearching(false)} />
    </header>
  );
}
