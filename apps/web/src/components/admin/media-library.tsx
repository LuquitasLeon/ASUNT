'use client';

import type { MediaModel, Paginated } from '@asunt/contracts';
import NextImage from 'next/image';
import { type ChangeEvent, useCallback, useEffect, useRef, useState } from 'react';
import { adminClient, errorMessages } from '@/lib/admin-client';
import { Icon } from '../ui/icons';
import { ErrorList, Pager } from './feedback';
import { inputClass, smallButton } from './styles';

export function MediaLibrary({ onPick, imagesOnly = false }: { onPick?: (media: MediaModel) => void; imagesOnly?: boolean }) {
  const [page, setPage] = useState(1);
  const [query, setQuery] = useState('');
  const [data, setData] = useState<Paginated<MediaModel> | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const load = useCallback(() => adminClient.list<MediaModel>('media', { page, q: query }).then(setData, (e) => setErrors(errorMessages(e))), [page, query]);
  useEffect(() => { const timer = setTimeout(() => void load(), query ? 200 : 0); return () => clearTimeout(timer); }, [load, query]);

  const upload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setBusy(true);
    setErrors([]);
    try { const media = await adminClient.upload<MediaModel>(file); if (onPick) onPick(media); else await load(); } catch (e) { setErrors(errorMessages(e)); }
    setBusy(false);
  };
  const remove = async (media: MediaModel) => {
    if (!confirm(`¿Eliminar "${media.filename}"? Si una página lo usa, va a dejar de verse.`)) return;
    try { await adminClient.remove('media', media.id); await load(); } catch (e) { setErrors(errorMessages(e)); }
  };
  const items = data?.items.filter((m) => !imagesOnly || m.mimeType.startsWith('image/')) ?? [];
  return (
    <>
      <div className="mb-5 flex flex-wrap items-end gap-4">
        <label className="grow font-semibold">Buscar archivo<input type="search" value={query} onChange={(e) => { setQuery(e.target.value); setPage(1); }} className={inputClass} /></label>
        <label className={`${smallButton} mb-0.5 has-focus-visible:outline-3`}>{busy ? 'Subiendo…' : 'Subir archivo'}<input type="file" className="sr-only" disabled={busy} accept={imagesOnly ? 'image/jpeg,image/png,image/webp,image/gif' : 'image/jpeg,image/png,image/webp,image/gif,application/pdf,.docx,.xlsx'} onChange={upload} /></label>
      </div>
      <ErrorList errors={errors} />
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
        {items.map((media) => {
          const thumb = media.mimeType.startsWith('image/') ? <NextImage src={media.url} alt="" width={240} height={180} className="aspect-[4/3] w-full object-cover" /> : <span className="grid aspect-[4/3] place-items-center bg-niebla"><Icon name="download" className="size-9" /></span>;
          return (
            <li key={media.id} className="overflow-hidden rounded-[3px] bg-white">
              {onPick ? <button type="button" onClick={() => onPick(media)} className="block w-full text-left hover:bg-niebla">{thumb}<span className="block truncate p-3 font-semibold">{media.filename}</span></button> : <><a href={media.url} target="_blank" rel="noopener noreferrer">{thumb}<span className="block truncate p-3 pb-0 font-semibold">{media.filename}</span></a><button type="button" onClick={() => remove(media)} aria-label={`Eliminar ${media.filename}`} className="min-h-11 px-3 text-enlace underline">Eliminar</button></>}
            </li>
          );
        })}
      </ul>
      {data?.total === 0 && <p>No hay archivos{query && ` que coincidan con “${query}”`}.</p>}
      {data && <Pager data={data} onChange={setPage} />}
    </>
  );
}

export function MediaDialog({ onClose, onPick, imagesOnly }: { onClose: () => void; onPick: (media: MediaModel) => void; imagesOnly?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { ref.current?.showModal(); }, []);
  return (
    <dialog ref={ref} onClose={onClose} aria-label="Elegir archivo" className="m-auto max-h-[88dvh] w-[min(64rem,94vw)] overflow-y-auto rounded-[3px] bg-niebla p-6">
      <div className="mb-4 flex justify-between"><h2 className="title-md">Elegí un archivo</h2><button type="button" onClick={onClose} aria-label="Cerrar" className="grid size-11 place-items-center rounded-[3px] hover:bg-linea"><Icon name="close" /></button></div>
      <MediaLibrary onPick={onPick} imagesOnly={imagesOnly} />
    </dialog>
  );
}

export function MediaPicker({ label, value, onChange, image, required }: { label: string; value: string; onChange: (url: string | null) => void; image: boolean; required?: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <label className="block font-semibold">{label}{required && <span className="font-normal"> (obligatorio)</span>}<input value={value} onChange={(e) => onChange(e.target.value || null)} placeholder="Elegí un archivo o pegá un enlace" className={inputClass} /></label>
      <div className="mt-2 flex items-center gap-3">{image && value.startsWith('/media/') && <NextImage src={value} alt="" width={120} height={90} className="h-20 w-28 rounded-[3px] object-cover" />}<button type="button" className={smallButton} onClick={() => setOpen(true)}>Elegir o subir</button></div>
      {open && <MediaDialog imagesOnly={image} onClose={() => setOpen(false)} onPick={(media) => { onChange(media.url); setOpen(false); }} />}
    </div>
  );
}
