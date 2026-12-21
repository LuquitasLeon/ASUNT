'use client';

import { buttonClass } from '@/components/ui/button';

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <div className="wrap min-h-[70svh] py-40">
      <h1 className="title-lg">No pudimos cargar esta página</h1>
      <p className="lead mt-4 max-w-xl">Es un problema nuestro. Probá de nuevo en un momento. Para emergencias, llamá a SOREMER: <a className="font-bold underline" href="tel:08008880412">0800-888-0412</a>.</p>
      <button type="button" onClick={reset} className={`${buttonClass()} mt-7`}>Volver a intentar</button>
    </div>
  );
}
