'use client';

import { RESOURCES, Role, type UserModel } from '@asunt/contracts';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { createContext, type ReactNode, useContext, useEffect, useState } from 'react';
import { adminClient } from '@/lib/admin-client';
import { cx } from '@/lib/format';
import { Logo } from '../ui/logo';

type Session = Pick<UserModel, 'id' | 'email' | 'name' | 'role'>;
const SessionContext = createContext<Session | null>(null);
export function useSession(): Session {
  const session = useContext(SessionContext);
  if (!session) throw new Error('useSession fuera del panel');
  return session;
}

export function AdminShell({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const router = useRouter();
  const pathname = usePathname();
  useEffect(() => { adminClient.me<Session>().then(setSession, () => router.replace('/admin/ingresar')); }, [router]);
  if (!session) return <p className="p-10" role="status">Cargando el panel…</p>;
  const links = [...RESOURCES.filter((r) => !r.adminOnly || session.role === Role.Admin), { name: 'messages', label: 'Mensajes' }, { name: 'media', label: 'Archivos' }];
  return (
    <SessionContext value={session}>
      <div className="lg:grid lg:grid-cols-[16rem_1fr]">
        <aside className="on-dark bg-azul p-4 text-white lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col lg:overflow-y-auto">
          <Link href="/admin" aria-label="Inicio del panel" className="mb-4 inline-block p-2"><Logo inverted /></Link>
          <nav aria-label="Panel"><ul className="flex gap-1 overflow-x-auto lg:block">{links.map((link) => { const active = pathname.startsWith(`/admin/${link.name}`); return <li key={link.name}><Link href={`/admin/${link.name}`} aria-current={active ? 'page' : undefined} className={cx('flex min-h-11 items-center rounded-[3px] px-3 font-semibold whitespace-nowrap', active ? 'bg-white text-tinta' : 'hover:bg-white/15')}>{link.label}</Link></li>; })}</ul></nav>
          <div className="mt-4 flex flex-wrap gap-x-5 px-3 lg:mt-auto lg:block">
            <a href="/" target="_blank" rel="noopener" className="flex min-h-11 items-center font-semibold underline underline-offset-4">Ver el sitio</a>
            <button type="button" className="min-h-11 font-semibold underline underline-offset-4" onClick={() => adminClient.logout().finally(() => router.replace('/admin/ingresar'))}>Cerrar sesión</button>
          </div>
        </aside>
        <main className="min-w-0 p-5 sm:p-9">{children}</main>
      </div>
    </SessionContext>
  );
}
