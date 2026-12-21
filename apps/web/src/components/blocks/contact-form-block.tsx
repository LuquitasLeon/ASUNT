'use client';

import { type FormEvent, type ReactNode, useRef, useState } from 'react';
import { buttonClass } from '../ui/button';
import type { BlockProps } from './block-renderer';
import { BlockTitle } from './block-title';

const SUBJECTS = ['Afiliación', 'Plan Joven', 'Autorizaciones', 'Medicamentos', 'Centros médicos', 'Prestadores', 'Otro tema'];
const field = 'mt-1.5 block w-full rounded-[3px] border border-gris bg-white px-4 py-3 font-normal text-tinta transition-colors hover:border-tinta focus:border-tinta';

const Field = ({ label, optional, children }: { label: string; optional?: boolean; children: ReactNode }) => (
  <label className="block font-semibold">{label}{optional && <span className="font-normal"> (opcional)</span>}{children}</label>
);

export function ContactFormBlock({ block }: BlockProps<'contactForm'>) {
  const [state, setState] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [errors, setErrors] = useState<string[]>([]);
  const status = useRef<HTMLDivElement>(null);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setState('sending');
    setErrors([]);
    try {
      const response = await fetch('/api/site/contact', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(Object.fromEntries(new FormData(event.currentTarget))) });
      if (response.ok) setState('sent');
      else {
        const { message } = (await response.json().catch(() => ({}))) as { message?: string | string[] };
        setErrors(response.status === 429 ? ['Enviaste varios mensajes seguidos. Esperá unos minutos y probá de nuevo.'] : [message ?? 'No pudimos enviar el mensaje. Probá de nuevo.'].flat());
        setState('idle');
      }
    } catch {
      setErrors(['No hay conexión. Revisá internet y probá de nuevo.']);
      setState('idle');
    }
    requestAnimationFrame(() => status.current?.focus());
  };

  if (state === 'sent') {
    return (
      <div ref={status} tabIndex={-1} className="border-y border-tinta py-10 outline-none">
        <h2 className="title-lg">Mensaje enviado</h2>
        <p className="mt-3 text-lg">Te respondemos por correo. Si es urgente, usá los números de WhatsApp.</p>
      </div>
    );
  }
  return (
    <>
      <BlockTitle>{block.title}</BlockTitle>
      <form onSubmit={submit} className="grid max-w-3xl gap-5 sm:grid-cols-2">
        <div ref={status} tabIndex={-1} role="alert" className="outline-none sm:col-span-2">
          {errors.length > 0 && <ul className="rounded-[3px] bg-[#fde7e4] p-4 font-semibold text-alerta">{errors.map((error) => <li key={error}>{error}</li>)}</ul>}
        </div>
        <Field label="Nombre y apellido"><input name="name" required maxLength={120} autoComplete="name" className={field} /></Field>
        <Field label="Correo electrónico"><input name="email" type="email" required maxLength={200} autoComplete="email" className={field} /></Field>
        <Field label="Teléfono" optional><input name="phone" type="tel" maxLength={40} autoComplete="tel" className={field} /></Field>
        <Field label="Motivo"><select name="subject" required defaultValue="" className={field}><option value="" disabled>Elegí un tema</option>{SUBJECTS.map((s) => <option key={s}>{s}</option>)}</select></Field>
        <div className="sm:col-span-2"><Field label="Mensaje"><textarea name="message" required maxLength={3000} rows={6} aria-describedby="privacidad" className={field} /></Field></div>
        <div className="absolute -left-[9999px]" aria-hidden="true"><label>No completar<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
        <p id="privacidad" className="text-gris sm:col-span-2">No incluyas diagnósticos, estudios ni otros datos de salud. Usamos tus datos solo para responderte.</p>
        <button type="submit" disabled={state === 'sending'} className={`${buttonClass()} justify-self-start disabled:opacity-60`}>{state === 'sending' ? 'Enviando…' : 'Enviar mensaje'}</button>
      </form>
    </>
  );
}
