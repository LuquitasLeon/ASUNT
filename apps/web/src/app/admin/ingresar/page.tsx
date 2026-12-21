'use client';

import { useRouter } from 'next/navigation';
import { type FormEvent, useState } from 'react';
import { inputClass } from '@/components/admin/styles';
import { buttonClass } from '@/components/ui/button';
import { Logo } from '@/components/ui/logo';
import { adminClient, errorMessages } from '@/lib/admin-client';

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError('');
    try {
      await adminClient.login(String(form.get('email')), String(form.get('password')));
      router.replace('/admin');
    } catch (reason) {
      setError(errorMessages(reason).join('. '));
      setBusy(false);
    }
  };
  return (
    <main className="grid min-h-dvh place-items-center p-4">
      <form onSubmit={submit} className="w-full max-w-md space-y-5 rounded-[3px] border border-linea bg-white p-8">
        <Logo />
        <h1 className="title-md border-t border-tinta pt-5">Panel de administración</h1>
        <label className="block font-semibold">Correo<input name="email" type="email" required autoComplete="username" className={inputClass} /></label>
        <label className="block font-semibold">Contraseña<input name="password" type="password" required autoComplete="current-password" className={inputClass} /></label>
        <p role="alert" className="font-semibold text-alerta">{error}</p>
        <button type="submit" disabled={busy} className={`${buttonClass()} w-full disabled:opacity-60`}>{busy ? 'Ingresando…' : 'Ingresar'}</button>
      </form>
    </main>
  );
}
