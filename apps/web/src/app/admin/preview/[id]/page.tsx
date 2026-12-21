import type { PageView } from '@asunt/contracts';
import { cookies } from 'next/headers';
import { notFound, redirect } from 'next/navigation';
import { MotionProvider } from '@/components/motion/motion-provider';
import { PageBody } from '@/components/site/page-body';

/** Muestra la última versión guardada, aunque esté en borrador. Requiere sesión. */
export default async function PreviewPage({ params }: { params: Promise<{ id: string }> }) {
  const response = await fetch(`${process.env.API_URL ?? 'http://127.0.0.1:4000'}/api/admin/preview/pages/${encodeURIComponent((await params).id)}`, { headers: { cookie: (await cookies()).toString() }, cache: 'no-store' });
  if (response.status === 401) redirect('/admin/ingresar');
  if (!response.ok) notFound();
  return (
    <MotionProvider>
      <p className="fixed inset-x-0 top-0 z-50 bg-tinta p-3 text-center font-bold text-white">Vista previa: así se ve la última versión guardada</p>
      <main className="bg-white text-base"><PageBody page={(await response.json()) as PageView} /></main>
    </MotionProvider>
  );
}
