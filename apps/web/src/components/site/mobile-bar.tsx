import Link from 'next/link';
import { Icon } from '../ui/icons';

const item = 'flex min-h-[4rem] flex-col items-center justify-center gap-0.5 text-[0.86rem] font-semibold';

/** Barra fija del celular: lo esencial siempre a mano, con texto además del ícono. */
export function MobileBar({ onSearch, onMenu }: { onSearch: () => void; onMenu: () => void }) {
  return (
    <div className="fixed inset-x-0 bottom-0 grid grid-cols-4 border-t border-linea bg-white pb-[env(safe-area-inset-bottom)] md:hidden">
      <Link href="/" className={item}><Icon name="home" />Inicio</Link>
      <button type="button" onClick={onSearch} className={item}><Icon name="search" />Buscar<span className="sr-only"> en el sitio</span></button>
      <Link href="/prestaciones/emergencias" className={`${item} bg-alerta text-white`}><Icon name="phone" />Emergencias</Link>
      <button type="button" onClick={onMenu} className={item}><Icon name="menu" /><span className="sr-only">Abrir el </span><span>Menú</span></button>
    </div>
  );
}
