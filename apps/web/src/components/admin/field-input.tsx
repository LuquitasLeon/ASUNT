'use client';

import { type Block, BLOCK_DEFINITIONS, DAY_NAMES, type FieldDef, type IsoDay, type Paginated, type TimeRange, type WeeklyHours } from '@asunt/contracts';
import { useEffect, useId, useState } from 'react';
import { adminClient } from '@/lib/admin-client';
import { Icon } from '../ui/icons';
import { MediaPicker } from './media-library';
import { RichEditor } from './rich-editor';
import { inputClass, smallButton } from './styles';

interface InputProps<T = unknown> {
  field: FieldDef;
  value: T;
  onChange: (value: unknown) => void;
  excludeId?: string | null;
}

type Item = Record<string, unknown>;
const move = <T,>(list: T[], from: number, to: number): T[] => { const next = [...list]; next.splice(to, 0, ...next.splice(from, 1)); return next; };
const label = (field: FieldDef) => <>{field.label}{field.required && <span className="font-normal"> (obligatorio)</span>}</>;

/** Dibuja el control que corresponde a cada tipo de campo; `list` y `blocks` se llaman a sí mismos. */
export function FieldInput({ field, value, onChange, excludeId }: InputProps) {
  const id = useId();
  const help = field.help && <span id={`${id}-help`} className="mt-1 block font-normal">{field.help}</span>;
  const common = { id, 'aria-describedby': field.help ? `${id}-help` : undefined, required: field.required, className: inputClass };
  const text = typeof value === 'string' ? value : '';

  switch (field.type) {
    case 'boolean':
      return <label className="flex min-h-11 items-center gap-3 font-semibold"><input type="checkbox" checked={value === true} onChange={(e) => onChange(e.target.checked)} className="size-6 accent-azul" />{field.label}{help}</label>;
    case 'select':
      return <label className="block font-semibold">{label(field)}<select {...common} value={text} onChange={(e) => onChange(e.target.value)}>{field.options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select>{help}</label>;
    case 'relation':
      return <RelationInput field={field} value={value} onChange={onChange} excludeId={excludeId} />;
    case 'textarea':
      return <label className="block font-semibold">{label(field)}<textarea {...common} rows={3} value={text} onChange={(e) => onChange(e.target.value)} />{help}</label>;
    case 'lines':
      return <label className="block font-semibold">{label(field)}<textarea {...common} rows={5} value={Array.isArray(value) ? value.join('\n') : ''} onChange={(e) => onChange(e.target.value.split('\n'))} onBlur={(e) => onChange(e.target.value.split('\n').map((l) => l.trim()).filter(Boolean))} />{help}</label>;
    case 'number':
      return <label className="block font-semibold">{label(field)}<input {...common} type="number" value={typeof value === 'number' ? value : ''} onChange={(e) => onChange(e.target.value === '' ? null : Number(e.target.value))} />{help}</label>;
    case 'datetime':
      return <label className="block font-semibold">{label(field)}<input {...common} type="datetime-local" value={toLocal(value)} onChange={(e) => onChange(e.target.value ? new Date(`${e.target.value}:00-03:00`).toISOString() : null)} /><span className="font-normal">Hora de Tucumán. Con una fecha futura, se publica sola ese día.</span></label>;
    case 'html':
      return <div role="group" aria-labelledby={id}><p id={id} className="mb-1 font-semibold">{label(field)}</p><RichEditor value={text} onChange={onChange} label={field.label} /></div>;
    case 'image': case 'file':
      return <MediaPicker label={field.label} required={field.required} image={field.type === 'image'} value={text} onChange={onChange} />;
    case 'hours':
      return <HoursInput field={field} value={(value ?? {}) as WeeklyHours} onChange={onChange} />;
    case 'list':
      return <ListInput field={field} value={Array.isArray(value) ? (value as Item[]) : []} onChange={onChange} />;
    case 'blocks':
      return <BlocksInput field={field} value={Array.isArray(value) ? (value as Block[]) : []} onChange={onChange} />;
    default:
      return <label className="block font-semibold">{label(field)}<input {...common} type={field.type === 'password' || field.type === 'email' ? field.type : 'text'} autoComplete={field.type === 'password' ? 'new-password' : 'off'} value={text} onChange={(e) => onChange(e.target.value)} />{help}</label>;
  }
}

const toLocal = (value: unknown) => (typeof value === 'string' && value ? new Date(value).toLocaleString('sv-SE', { timeZone: 'America/Argentina/Tucuman' }).slice(0, 16).replace(' ', 'T') : '');

function RelationInput({ field, value, onChange, excludeId }: InputProps) {
  const [options, setOptions] = useState<(Item & { id: string })[]>([]);
  useEffect(() => { adminClient.list<Item & { id: string }>(field.resource!, { pageSize: 500 }).then((d: Paginated<Item & { id: string }>) => setOptions(d.items), () => undefined); }, [field.resource]);
  return (
    <label className="block font-semibold">{label(field)}
      <select value={typeof value === 'string' ? value : ''} onChange={(e) => onChange(e.target.value || null)} className={inputClass}>
        <option value="">{field.required ? 'Elegí una opción' : 'Ninguna'}</option>
        {options.filter((o) => o.id !== excludeId && o.path !== '/').map((o) => <option key={o.id} value={o.id}>{String(o.path ?? o.title)}</option>)}
      </select>
    </label>
  );
}

function HoursInput({ field, value, onChange }: InputProps<WeeklyHours>) {
  const days = Object.keys(DAY_NAMES).map(Number) as IsoDay[];
  const set = (day: IsoDay, ranges: TimeRange[]) => { const next = { ...value, [day]: ranges }; if (!ranges.length) delete next[day]; onChange(next); };
  return (
    <fieldset className="rounded-[3px] border-2 border-linea bg-white p-5">
      <legend className="px-2 font-semibold">{label(field)}</legend>
      <ul className="space-y-2">
        {days.map((day) => {
          const ranges = value[day] ?? [];
          return (
            <li key={day} className="flex flex-wrap items-center gap-2 border-b border-linea pb-2 last:border-0">
              <span className="w-24 font-semibold">{DAY_NAMES[day]}</span>
              {ranges.map((range, i) => (
                <span key={i} className="flex items-center gap-1.5">
                  {(['from', 'to'] as const).map((edge) => <input key={edge} type="time" aria-label={`${DAY_NAMES[day]}, ${edge === 'from' ? 'desde' : 'hasta'}`} value={range[edge]} onChange={(e) => set(day, ranges.map((r, n) => (n === i ? { ...r, [edge]: e.target.value } : r)))} className="rounded-[3px] border-2 border-[#8aa3b0] px-2 py-1.5" />)}
                  <button type="button" aria-label={`Quitar horario del ${DAY_NAMES[day]}`} onClick={() => set(day, ranges.filter((_, n) => n !== i))} className="grid size-9 place-items-center rounded-[3px] hover:bg-linea"><Icon name="close" className="size-4" /></button>
                </span>
              ))}
              <button type="button" className="min-h-9 px-2 font-semibold text-enlace underline" onClick={() => set(day, [...ranges, { from: '08:00', to: '12:00' }])}>{ranges.length ? 'Otro horario' : 'Agregar horario'}</button>
            </li>
          );
        })}
      </ul>
      <button type="button" className={`${smallButton} mt-3`} disabled={!value[1]?.length} onClick={() => onChange({ ...value, ...Object.fromEntries([2, 3, 4, 5].map((d) => [d, value[1]])) })}>Copiar el lunes de martes a viernes</button>
    </fieldset>
  );
}

function ItemActions({ index, total, name, onMove, onRemove }: { index: number; total: number; name: string; onMove: (to: number) => void; onRemove: () => void }) {
  const button = 'grid size-10 place-items-center rounded-[3px] hover:bg-linea disabled:opacity-25';
  return (
    <span className="flex">
      <button type="button" className={button} disabled={index === 0} onClick={() => onMove(index - 1)} aria-label={`Subir ${name}`}><Icon name="chevron" className="size-5 rotate-180" /></button>
      <button type="button" className={button} disabled={index === total - 1} onClick={() => onMove(index + 1)} aria-label={`Bajar ${name}`}><Icon name="chevron" className="size-5" /></button>
      <button type="button" className={button} onClick={onRemove} aria-label={`Quitar ${name}`}><Icon name="close" className="size-5" /></button>
    </span>
  );
}

function ListInput({ field, value, onChange }: InputProps<Item[]>) {
  const fields = field.fields ?? [];
  return (
    <fieldset className="rounded-[3px] border-2 border-linea p-4">
      <legend className="px-2 font-semibold">{label(field)}</legend>
      <ol className="space-y-3">
        {value.map((item, i) => (
          <li key={i} className="rounded-[3px] bg-niebla p-4">
            <div className="flex items-center justify-between"><span className="font-semibold">{i + 1}</span><ItemActions index={i} total={value.length} name={`elemento ${i + 1}`} onMove={(to) => onChange(move(value, i, to))} onRemove={() => onChange(value.filter((_, n) => n !== i))} /></div>
            <div className="space-y-3">{fields.map((sub) => <FieldInput key={sub.name} field={sub} value={item[sub.name]} onChange={(v) => onChange(value.map((it, n) => (n === i ? { ...it, [sub.name]: v } : it)))} />)}</div>
          </li>
        ))}
      </ol>
      <button type="button" className={`${smallButton} mt-3`} onClick={() => onChange([...value, {}])}>Agregar elemento</button>
    </fieldset>
  );
}

function BlocksInput({ field, value, onChange }: InputProps<Block[]>) {
  const [type, setType] = useState(BLOCK_DEFINITIONS[0]!.type);
  const [keys, setKeys] = useState<string[]>(() => value.map(() => crypto.randomUUID()));
  const [opened, setOpened] = useState<string | null>(null);
  const update = (blocks: Block[], nextKeys = keys) => { setKeys(nextKeys); onChange(blocks); };
  const add = () => {
    const definition = BLOCK_DEFINITIONS.find((d) => d.type === type)!;
    const defaults = Object.fromEntries(definition.fields.filter((f) => ['list', 'lines'].includes(f.type) || f.type === 'select').map((f) => [f.name, f.type === 'select' ? f.options![0]!.value : []]));
    const key = crypto.randomUUID();
    setOpened(key);
    update([...value, { type, ...defaults } as unknown as Block], [...keys, key]);
  };
  return (
    <fieldset>
      <legend className="mb-2 font-semibold">{label(field)}</legend>
      <ol className="space-y-2">
        {value.map((block, i) => {
          const definition = BLOCK_DEFINITIONS.find((d) => d.type === block.type);
          const key = keys[i] ?? String(i);
          if (!definition) return null;
          const heading = 'title' in block && block.title ? ` · ${block.title}` : '';
          return (
            <li key={key} className="rounded-[3px] border-2 border-linea bg-white">
              <div className="flex items-center gap-2 p-2 pl-4">
                <button type="button" aria-expanded={opened === key} onClick={() => setOpened(opened === key ? null : key)} className="flex min-h-11 grow items-center gap-2 text-left"><Icon name="chevron" className={`size-5 transition-transform ${opened === key ? 'rotate-180' : ''}`} /><span><strong>{definition.label}</strong>{heading}</span></button>
                <ItemActions index={i} total={value.length} name={definition.label} onMove={(to) => update(move(value, i, to), move(keys, i, to))} onRemove={() => update(value.filter((_, n) => n !== i), keys.filter((_, n) => n !== i))} />
              </div>
              {opened === key && <div className="space-y-4 border-t-2 border-linea p-4">{definition.fields.map((sub) => <FieldInput key={sub.name} field={sub} value={(block as unknown as Item)[sub.name]} onChange={(v) => update(value.map((b, n) => (n === i ? ({ ...b, [sub.name]: v } as Block) : b)))} />)}</div>}
            </li>
          );
        })}
      </ol>
      <div className="mt-3 flex flex-wrap items-end gap-3"><label className="font-semibold">Sumar un bloque<select value={type} onChange={(e) => setType(e.target.value as typeof type)} className={inputClass}>{BLOCK_DEFINITIONS.map((d) => <option key={d.type} value={d.type}>{d.label}</option>)}</select></label><button type="button" className={`${smallButton} mb-1`} onClick={add}>Agregar bloque</button></div>
    </fieldset>
  );
}
