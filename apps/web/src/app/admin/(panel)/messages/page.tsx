'use client';

import type { ContactMessageModel, Paginated } from '@asunt/contracts';
import { useCallback, useEffect, useState } from 'react';
import { ErrorList, Pager } from '@/components/admin/feedback';
import { smallButton } from '@/components/admin/styles';
import { adminClient, errorMessages } from '@/lib/admin-client';
import { cx, formatDate } from '@/lib/format';

export default function MessagesPage() {
  const [page, setPage] = useState(1);
  const [data, setData] = useState<Paginated<ContactMessageModel> | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const load = useCallback(() => adminClient.list<ContactMessageModel>('messages', { page }).then(setData, (e) => setErrors(errorMessages(e))), [page]);
  useEffect(() => void load(), [load]);
  const act = async (work: Promise<unknown>) => { try { await work; await load(); } catch (e) { setErrors(errorMessages(e)); } };
  return (
    <>
      <h1 className="title-lg mb-6">Mensajes</h1>
      <ErrorList errors={errors} />
      {data?.total === 0 && <p className="rounded-[3px] bg-white p-8">Todavía no llegó ningún mensaje.</p>}
      <ul className="space-y-3">
        {data?.items.map((message) => (
          <li key={message.id} className={cx('rounded-[3px] bg-white p-6', !message.read && 'border-l-4 border-azul')}>
            <div className="flex flex-wrap justify-between gap-2"><h2 className="title-sm">{message.subject}{!message.read && <span className="sr-only"> (sin leer)</span>}</h2><time dateTime={message.createdAt}>{formatDate(message.createdAt)}</time></div>
            <p className="font-semibold">{message.name} · <a className="text-enlace underline" href={`mailto:${message.email}?subject=${encodeURIComponent(`Re: ${message.subject}`)}`}>{message.email}</a>{message.phone && ` · ${message.phone}`}</p>
            <p className="my-4 max-w-3xl whitespace-pre-wrap">{message.message}</p>
            <div className="flex gap-2"><button type="button" className={smallButton} onClick={() => act(adminClient.update('messages', message.id, { read: !message.read }))}>{message.read ? 'Marcar sin leer' : 'Marcar como leído'}</button><button type="button" className={smallButton} onClick={() => confirm('¿Eliminar este mensaje? No se puede deshacer.') && act(adminClient.remove('messages', message.id))}>Eliminar</button></div>
          </li>
        ))}
      </ul>
      {data && <Pager data={data} onChange={setPage} />}
    </>
  );
}
