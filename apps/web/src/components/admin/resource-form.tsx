'use client';

import { type FieldDef, PublishStatus, type ResourceDef } from '@asunt/contracts';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { type FormEvent, useEffect, useState } from 'react';
import { adminClient, errorMessages } from '@/lib/admin-client';
import { buttonClass } from '../ui/button';
import { Icon } from '../ui/icons';
import { ErrorList } from './feedback';
import { FieldInput } from './field-input';
import { smallButton } from './styles';

type Values = Record<string, unknown>;

export function initialValue(field: FieldDef): unknown {
  switch (field.type) {
    case 'boolean': return field.name !== 'scheduleVerified';
    case 'number': return 0;
    case 'select': return field.name === 'status' ? PublishStatus.Draft : (field.options?.[0]?.value ?? '');
    case 'datetime': return new Date().toISOString();
    case 'lines': case 'list': case 'blocks': return [];
    case 'hours': return {};
    default: return null;
  }
}

/** Formulario de cualquier recurso: los campos salen de su definición. */
export function ResourceForm({ resource, id }: { resource: ResourceDef; id: string | null }) {
  const router = useRouter();
  const [values, setValues] = useState<Values | null>(id ? null : Object.fromEntries(resource.fields.map((f) => [f.name, initialValue(f)])));
  const [errors, setErrors] = useState<string[]>([]);
  const [state, setState] = useState<'clean' | 'dirty' | 'saving' | 'saved'>('clean');

  useEffect(() => { if (id) adminClient.get<Values>(resource.name, id).then(setValues, (e) => setErrors(errorMessages(e))); }, [id, resource.name]);
  useEffect(() => {
    if (state !== 'dirty') return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [state]);

  const change = (name: string, value: unknown) => { setValues((current) => ({ ...current, [name]: value })); setState('dirty'); };
  const fail = (error: unknown) => { setErrors(errorMessages(error)); setState('dirty'); window.scrollTo({ top: 0, behavior: 'smooth' }); };

  const save = async (event: FormEvent) => {
    event.preventDefault();
    setState('saving');
    setErrors([]);
    const data = Object.fromEntries(resource.fields.map((field) => [field.name, values?.[field.name] ?? null]));
    try {
      const saved = id ? await adminClient.update<Values & { id: string }>(resource.name, id, data) : await adminClient.create<Values & { id: string }>(resource.name, data);
      setState('saved');
      if (id) setValues({ ...saved, password: null });
      else router.replace(`/admin/${resource.name}/${saved.id}`);
    } catch (error) { fail(error); }
  };
  const remove = async () => {
    if (!id || !confirm(`¿Eliminar esta ${resource.singular}? No se puede deshacer.`.replace(/esta (lugar|especialista|plan|canal|documento|dato|usuario)/, 'este $1'))) return;
    try { await adminClient.remove(resource.name, id); router.replace(`/admin/${resource.name}`); } catch (error) { fail(error); }
  };

  const path = resource.name === 'pages' ? values?.path : resource.name === 'news' && values?.slug ? `/noticias/${values.slug}` : null;
  return (
    <>
      <Link href={`/admin/${resource.name}`} className="mb-3 inline-flex min-h-11 items-center gap-2 font-semibold underline-offset-4 hover:underline"><Icon name="arrow" className="size-5 rotate-180" />{resource.label}</Link>
      <h1 className="title-lg mb-6">{id ? 'Editar' : 'Agregar'} {resource.singular}</h1>
      <ErrorList errors={errors} />
      {values && (
        <form onSubmit={save} noValidate className="max-w-4xl space-y-6 pb-28">
          {resource.fields.map((field) => <FieldInput key={field.name} field={field} value={values[field.name]} onChange={(value) => change(field.name, value)} excludeId={id} />)}
          <div className="fixed inset-x-0 bottom-0 z-20 flex flex-wrap items-center gap-3 border-t-2 border-linea bg-white p-3 lg:left-64 lg:px-9">
            <button type="submit" disabled={state === 'saving'} className={`${buttonClass()} disabled:opacity-60`}>{state === 'saving' ? 'Guardando…' : 'Guardar'}</button>
            <span role="status" className="font-semibold">{state === 'saved' ? 'Cambios guardados' : state === 'dirty' ? 'Hay cambios sin guardar' : ''}</span>
            <span className="ml-auto flex gap-2">
              {id && resource.name === 'pages' && path !== '/' && <a href={`/admin/preview/${id}`} target="_blank" rel="noopener" className={smallButton}>Vista previa</a>}
              {id && typeof path === 'string' && values.status === PublishStatus.Published && <a href={path} target="_blank" rel="noopener" className={smallButton}>Ver en el sitio</a>}
              {id && <button type="button" onClick={remove} className={smallButton}>Eliminar</button>}
            </span>
          </div>
        </form>
      )}
    </>
  );
}
