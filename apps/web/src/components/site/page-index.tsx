'use client';

import { useEffect, useState } from 'react';
import { cx } from '@/lib/format';

/** Índice lateral de lectura: marca el apartado que está en pantalla. */
export function PageIndex({ items }: { items: { id: string; title: string }[] }) {
  // Un apartado sin datos cargados (por ejemplo, documentos) no se dibuja: tampoco va al índice.
  const [shown, setShown] = useState(items);
  const [current, setCurrent] = useState(items[0]?.id);
  useEffect(() => {
    setShown(items.filter(({ id }) => document.getElementById(id)?.childElementCount));
    const observer = new IntersectionObserver(
      (entries) => { const visible = entries.find((entry) => entry.isIntersecting); if (visible) setCurrent(visible.target.id); },
      { rootMargin: '-20% 0px -70% 0px' },
    );
    for (const { id } of items) { const section = document.getElementById(id); if (section) observer.observe(section); }
    return () => observer.disconnect();
  }, [items]);
  return (
    <nav aria-label="En esta página" className="sticky top-28 hidden self-start lg:block">
      <p className="mb-2 text-gris">En esta página</p>
      <ul className="border-t-2 border-(--c)">
        {shown.map((item) => <li key={item.id} className="border-b border-linea"><a href={`#${item.id}`} aria-current={current === item.id ? 'location' : undefined} className={cx('block py-2.5 leading-snug transition-colors duration-300 hover:text-(--c)', current === item.id ? 'font-semibold text-(--c)' : 'text-gris')}>{item.title}</a></li>)}
      </ul>
    </nav>
  );
}
