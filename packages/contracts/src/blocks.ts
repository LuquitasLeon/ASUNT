import { type FieldDef, FieldValidator } from './fields.js';
import { PlaceKind } from './enums.js';

interface BlockShapes {
  richText: { title?: string; html: string };
  notice: { tone: 'info' | 'warning'; title?: string; text: string };
  steps: { title?: string; items: { title: string; text?: string }[] };
  checklist: { title?: string; intro?: string; items: string[] };
  cards: { title?: string; items: { title: string; text?: string; href?: string; tag?: string }[] };
  faq: { title?: string; items: { question: string; answer: string }[] };
  coverage: { title?: string; items: { name: string; value: string; detail?: string }[] };
  timeline: { title?: string; items: { year: string; title: string; text: string }[] };
  tubes: { title?: string; items: { label: string; from: string; to: string; note?: string }[] };
  journey: { title?: string; items: { title: string; text: string }[] };
  cta: { title: string; text?: string; label: string; href: string };
  channels: { title?: string; group: string };
  places: { title?: string; kind: PlaceKind };
  documents: { title?: string; category: string };
  plans: { title?: string };
  authorities: { title?: string };
  newsList: { title?: string; mode: 'latest' | 'archive' };
  contactForm: { title?: string };
  gallery: { title?: string; images: { src: string; alt: string }[] };
  pending: { note?: string; channelGroup?: string };
}

export type BlockType = keyof BlockShapes;
export type Block<T extends BlockType = BlockType> = { [K in T]: { type: K } & BlockShapes[K] }[T];

export interface BlockDefinition {
  type: BlockType;
  label: string;
  fields: FieldDef[];
}

const title: FieldDef = { name: 'title', label: 'Título', type: 'text' };
const items = (fields: FieldDef[]): FieldDef => ({ name: 'items', label: 'Elementos', type: 'list', required: true, fields });
const text = (name: string, label: string, required = true): FieldDef => ({ name, label, type: 'text', required });
const area = (name: string, label: string, required = true): FieldDef => ({ name, label, type: 'textarea', required });
const time = (name: string, label: string): FieldDef => ({ name, label, type: 'text', required: true, max: 5 });
const option = (value: string, label: string) => ({ value, label });

export const PLACE_KIND_OPTIONS = [
  option(PlaceKind.MedicalCenter, 'Centro médico'),
  option(PlaceKind.Pharmacy, 'Farmacia'),
  option(PlaceKind.Optical, 'Óptica'),
  option(PlaceKind.Laboratory, 'Laboratorio'),
  option(PlaceKind.Office, 'Oficina'),
];

export const BLOCK_DEFINITIONS: BlockDefinition[] = [
  { type: 'richText', label: 'Texto con formato', fields: [title, { name: 'html', label: 'Contenido', type: 'html', required: true }] },
  {
    type: 'notice', label: 'Aviso',
    fields: [{ name: 'tone', label: 'Tipo', type: 'select', required: true, options: [option('info', 'Información'), option('warning', 'Importante')] }, title, area('text', 'Texto')],
  },
  { type: 'steps', label: 'Pasos', fields: [title, items([text('title', 'Paso'), area('text', 'Detalle', false)])] },
  { type: 'checklist', label: 'Lista de requisitos', fields: [title, area('intro', 'Introducción', false), { name: 'items', label: 'Requisitos (uno por línea)', type: 'lines', required: true }] },
  { type: 'cards', label: 'Tarjetas', fields: [title, items([text('title', 'Título'), area('text', 'Texto', false), { name: 'href', label: 'Enlace', type: 'url' }, text('tag', 'Etiqueta', false)])] },
  { type: 'faq', label: 'Preguntas frecuentes', fields: [title, items([text('question', 'Pregunta'), area('answer', 'Respuesta')])] },
  { type: 'coverage', label: 'Coberturas', fields: [title, items([text('name', 'Prestación'), text('value', 'Cobertura'), area('detail', 'Detalle', false)])] },
  { type: 'timeline', label: 'Línea de tiempo', fields: [title, items([text('year', 'Año'), text('title', 'Título'), area('text', 'Texto')])] },
  { type: 'tubes', label: 'Tubos de laboratorio (horarios)', fields: [title, items([text('label', 'Servicio'), time('from', 'Desde (HH:MM)'), time('to', 'Hasta (HH:MM)'), area('note', 'Nota', false)])] },
  { type: 'journey', label: 'Recorrido de viaje', fields: [title, items([text('title', 'Parada'), area('text', 'Texto')])] },
  { type: 'cta', label: 'Llamado a la acción', fields: [text('title', 'Título'), area('text', 'Texto', false), text('label', 'Texto del botón'), { name: 'href', label: 'Enlace', type: 'url', required: true }] },
  { type: 'channels', label: 'Canales de contacto', fields: [title, text('group', 'Grupo de canales ("todos" muestra todos)')] },
  { type: 'places', label: 'Lugares y horarios', fields: [title, { name: 'kind', label: 'Tipo', type: 'select', required: true, options: PLACE_KIND_OPTIONS }] },
  { type: 'documents', label: 'Documentos para descargar', fields: [title, text('category', 'Categoría')] },
  { type: 'plans', label: 'Comparador de planes', fields: [title] },
  { type: 'authorities', label: 'Autoridades', fields: [title] },
  {
    type: 'newsList', label: 'Listado de noticias',
    fields: [title, { name: 'mode', label: 'Modo', type: 'select', required: true, options: [option('latest', 'Últimas'), option('archive', 'Archivo con buscador')] }],
  },
  { type: 'contactForm', label: 'Formulario de contacto', fields: [title] },
  {
    type: 'gallery', label: 'Galería de imágenes',
    fields: [title, { name: 'images', label: 'Imágenes', type: 'list', required: true, fields: [{ name: 'src', label: 'Imagen', type: 'image', required: true }, text('alt', 'Descripción')] }],
  },
  { type: 'pending', label: 'Pendiente de ASUNT', fields: [area('note', 'Nota interna (no se publica)', false), text('channelGroup', 'Grupo de canales a mostrar', false)] },
];

export function validateBlocks(value: unknown): string[] {
  if (!Array.isArray(value)) return ['El contenido debe ser una lista de bloques'];
  return value.flatMap((block, i) => {
    const definition = BLOCK_DEFINITIONS.find((d) => d.type === (block as Block | null)?.type);
    if (!definition) return [`Bloque ${i + 1}: tipo desconocido`];
    return FieldValidator.validate(definition.fields, block as Record<string, unknown>, `${definition.label} (${i + 1})`);
  });
}
