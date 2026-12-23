import { PLACE_KIND_OPTIONS } from './blocks.js';
import { ChannelType, PublishStatus, Role, Section, SlideColor, SlideKind, Tone } from './enums.js';
import type { FieldDef } from './fields.js';

/** Describe un recurso del panel: con esto se arman el listado y el formulario, y se valida en la API. */
export interface ResourceDef {
  name: string;
  label: string;
  singular: string;
  description: string;
  columns: { name: string; label: string }[];
  fields: FieldDef[];
  publishable?: boolean;
  adminOnly?: boolean;
}

const option = (value: string, label: string) => ({ value, label });
const text = (name: string, label: string, extra: Partial<FieldDef> = {}): FieldDef => ({ name, label, type: 'text', required: true, ...extra });

const heading = text('title', 'Título');
const slug = text('slug', 'Dirección (URL)', { required: false, help: 'Si lo dejás vacío se genera desde el título.' });
const order: FieldDef = { name: 'order', label: 'Orden', type: 'number' };
const publishing: FieldDef[] = [
  { name: 'status', label: 'Estado', type: 'select', required: true, options: [option(PublishStatus.Draft, 'Borrador'), option(PublishStatus.Published, 'Publicado')] },
  { name: 'seoDescription', label: 'Descripción para buscadores', type: 'textarea', max: 300 },
];
const capital = (value: string) => value.charAt(0).toUpperCase() + value.slice(1);

export const RESOURCES: ResourceDef[] = [
  {
    name: 'news', label: 'Noticias', singular: 'noticia', description: 'Novedades y comunicados.', publishable: true,
    columns: [{ name: 'title', label: 'Título' }, { name: 'publishedAt', label: 'Fecha' }, { name: 'status', label: 'Estado' }],
    fields: [
      heading, slug,
      { name: 'publishedAt', label: 'Fecha de publicación', type: 'datetime', required: true },
      { name: 'coverUrl', label: 'Imagen principal', type: 'image' },
      { name: 'excerpt', label: 'Resumen', type: 'textarea', max: 600 },
      { name: 'html', label: 'Contenido', type: 'html' },
      ...publishing,
    ],
  },
  {
    name: 'slides', label: 'Portada', singular: 'diapositiva', description: 'Las diapositivas que pasan al principio del inicio.', publishable: true,
    columns: [{ name: 'title', label: 'Título' }, { name: 'kind', label: 'Tipo' }, { name: 'status', label: 'Estado' }],
    fields: [
      heading, slug,
      { name: 'kind', label: 'Tipo', type: 'select', required: true, options: [option(SlideKind.Photo, 'Foto'), option(SlideKind.App, 'Teléfono con la app'), option(SlideKind.Live, 'Horarios de hoy en vivo'), option(SlideKind.News, 'Última noticia'), option(SlideKind.Benefits, 'Folletos de beneficios')], help: '"Última noticia" toma sola el título, el resumen y la foto de la noticia más reciente.' },
      { name: 'color', label: 'Color de fondo', type: 'select', required: true, options: [option(SlideColor.Azul, 'Azul'), option(SlideColor.Petroleo, 'Verde azulado'), option(SlideColor.Verde, 'Verde'), option(SlideColor.Borravino, 'Borravino'), option(SlideColor.Terracota, 'Terracota')] },
      { name: 'text', label: 'Bajada', type: 'textarea', max: 220 },
      text('ctaLabel', 'Texto del botón'),
      { name: 'ctaHref', label: 'Enlace del botón', type: 'url', required: true },
      { name: 'imageUrl', label: 'Foto', type: 'image', help: 'Horizontal, de al menos 1400 px de ancho.' },
      text('imageAlt', 'Descripción de la foto', { required: false, help: 'Qué se ve, para quien no puede ver la imagen.' }),
      { name: 'highlights', label: 'Datos destacados', type: 'lines', help: 'Uno por renglón, cortos. Aparecen en las tarjetas que flotan sobre la foto.' },
      order, ...publishing,
    ],
  },
  {
    name: 'pages', label: 'Páginas', singular: 'página', description: 'Las secciones del menú y su contenido.', publishable: true,
    columns: [{ name: 'title', label: 'Título' }, { name: 'path', label: 'Dirección' }, { name: 'status', label: 'Estado' }],
    fields: [
      heading, slug,
      { name: 'parentId', label: 'Página superior', type: 'relation', resource: 'pages' },
      { name: 'section', label: 'Área', type: 'select', required: true, options: Object.values(Section).map((v) => option(v, capital(v))) },
      { name: 'tone', label: 'Tono', type: 'select', required: true, options: [option(Tone.Standard, 'Estándar'), option(Tone.Sober, 'Sobrio')], help: 'Usá "Sobrio" en temas sensibles: la página aparece sin animaciones de entrada.' },
      { name: 'intro', label: 'Introducción', type: 'textarea' },
      { name: 'blocks', label: 'Contenido', type: 'blocks' },
      { name: 'showInNav', label: 'Mostrar en el menú', type: 'boolean' },
      { name: 'navOrder', label: 'Orden en el menú', type: 'number' },
      ...publishing,
    ],
  },
  {
    name: 'places', label: 'Centros y farmacias', singular: 'lugar', description: 'Direcciones, teléfonos y horarios.', publishable: true,
    columns: [{ name: 'title', label: 'Nombre' }, { name: 'address', label: 'Dirección' }, { name: 'status', label: 'Estado' }],
    fields: [
      heading, slug,
      { name: 'kind', label: 'Tipo', type: 'select', required: true, options: PLACE_KIND_OPTIONS },
      text('address', 'Dirección'),
      { name: 'summary', label: 'Descripción', type: 'textarea' },
      text('phone', 'Teléfono', { required: false }),
      text('whatsapp', 'WhatsApp', { required: false, help: 'Con código de área, sin 0 ni 15.' }),
      { name: 'mapUrl', label: 'Enlace al mapa', type: 'url' },
      { name: 'hours', label: 'Horario de atención', type: 'hours' },
      { name: 'scheduleVerified', label: 'Horarios de especialistas revisados por ASUNT', type: 'boolean' },
      { name: 'scheduleSources', label: 'Planillas originales', type: 'list', fields: [text('label', 'Nombre'), { name: 'url', label: 'Archivo', type: 'image', required: true }] },
      order, ...publishing,
    ],
  },
  {
    name: 'practitioners', label: 'Especialistas', singular: 'especialista', description: 'Profesionales y días de atención.',
    columns: [{ name: 'name', label: 'Profesional' }, { name: 'specialty', label: 'Especialidad' }],
    fields: [
      text('name', 'Nombre'), text('specialty', 'Especialidad'),
      { name: 'placeId', label: 'Centro', type: 'relation', resource: 'places', required: true },
      { name: 'hours', label: 'Días y horarios', type: 'hours', required: true },
    ],
  },
  {
    name: 'plans', label: 'Planes', singular: 'plan', description: 'Datos del comparador de planes.', publishable: true,
    columns: [{ name: 'title', label: 'Plan' }, { name: 'audience', label: 'Para quién' }, { name: 'status', label: 'Estado' }],
    fields: [
      heading, slug, text('audience', 'Para quién es'),
      { name: 'summary', label: 'Resumen', type: 'textarea', required: true },
      { name: 'href', label: 'Página del plan', type: 'url', required: true },
      { name: 'features', label: 'Coberturas', type: 'list', fields: [text('name', 'Prestación'), text('value', 'Cobertura')] },
      order, ...publishing,
    ],
  },
  {
    name: 'channels', label: 'Canales de contacto', singular: 'canal', description: 'WhatsApp, teléfonos y correos.',
    columns: [{ name: 'label', label: 'Nombre' }, { name: 'value', label: 'Dato' }, { name: 'group', label: 'Grupo' }],
    fields: [
      text('label', 'Nombre'), text('group', 'Grupo'),
      { name: 'type', label: 'Tipo', type: 'select', required: true, options: [option(ChannelType.WhatsApp, 'WhatsApp'), option(ChannelType.Phone, 'Teléfono'), option(ChannelType.Email, 'Correo'), option(ChannelType.Web, 'Web')] },
      text('value', 'Número, correo o enlace'), text('note', 'Aclaración', { required: false }), order,
    ],
  },
  {
    name: 'documents', label: 'Documentos', singular: 'documento', description: 'Formularios y normativa para descargar.',
    columns: [{ name: 'title', label: 'Título' }, { name: 'category', label: 'Categoría' }],
    fields: [heading, text('category', 'Categoría'), { name: 'url', label: 'Archivo', type: 'file', required: true }, order],
  },
  {
    name: 'authorities', label: 'Autoridades', singular: 'autoridad', description: 'Quiénes conducen la institución.',
    columns: [{ name: 'name', label: 'Nombre' }, { name: 'position', label: 'Cargo' }],
    fields: [text('name', 'Nombre'), text('position', 'Cargo'), order],
  },
  {
    name: 'settings', label: 'Datos generales', singular: 'dato', description: 'Enlaces de la app, redes y textos globales.',
    columns: [{ name: 'label', label: 'Dato' }, { name: 'value', label: 'Valor' }],
    fields: [text('label', 'Descripción'), text('key', 'Clave', { help: 'El sitio la usa para encontrar el dato; no la cambies.' }), { name: 'value', label: 'Valor', type: 'textarea' }],
  },
  {
    name: 'redirects', label: 'Redirecciones', singular: 'redirección', description: 'Direcciones viejas que llevan a páginas nuevas.', adminOnly: true,
    columns: [{ name: 'from', label: 'Desde' }, { name: 'to', label: 'Hacia' }],
    fields: [{ name: 'from', label: 'Desde', type: 'url', required: true }, { name: 'to', label: 'Hacia', type: 'url', required: true }],
  },
  {
    name: 'users', label: 'Usuarios', singular: 'usuario', description: 'Quiénes pueden entrar al panel.', adminOnly: true,
    columns: [{ name: 'name', label: 'Nombre' }, { name: 'email', label: 'Correo' }, { name: 'role', label: 'Rol' }],
    fields: [
      text('name', 'Nombre'), { name: 'email', label: 'Correo', type: 'email', required: true },
      { name: 'role', label: 'Rol', type: 'select', required: true, options: [option(Role.Editor, 'Editor'), option(Role.Admin, 'Administrador')] },
      { name: 'active', label: 'Activo', type: 'boolean' },
      { name: 'password', label: 'Contraseña', type: 'password', help: 'Mínimo 12 caracteres. Al editar, dejala vacía para no cambiarla.' },
    ],
  },
];

export const findResource = (name: string): ResourceDef | undefined => RESOURCES.find((r) => r.name === name);
