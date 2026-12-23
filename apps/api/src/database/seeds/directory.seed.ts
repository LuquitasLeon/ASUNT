import { ChannelType, OpeningHours, PlaceKind, PublishStatus, SlideColor, SlideKind, type WeeklyHours } from '@asunt/contracts';

const UPLOADS = 'http://asunt.org.ar/wp-content/uploads';
const published = { status: PublishStatus.Published };
const map = (query: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${query}, San Miguel de Tucumán`)}`;

export const SETTINGS = [
  ['appWebUrl', 'App de ASUNT (web)', 'https://asunt-app.bymovi.com/#/welcome'],
  ['playStoreUrl', 'App en Google Play', 'https://play.google.com/store/apps/details?id=com.webexport.asunt'],
  ['appStoreUrl', 'App en App Store', 'https://apps.apple.com/ar/app/asunt/id6795752183'],
  ['cartillaUrl', 'Cartilla de prestadores', 'https://asunt-app.bymovi.com/#/providers'],
  ['providerLoginUrl', 'Validación para prestadores', 'https://asunt.bymovi.com/login'],
  ['affiliateStatusUrl', 'Consulta de afiliado activo', 'http://autogestion.asunt.org.ar/sgapi/afiliadoactivo.html'],
  ['facebookUrl', 'Facebook (a confirmar)', 'https://www.facebook.com/accionsocialunt'],
  ['instagramUrl', 'Instagram (a completar)', ''],
  ['youtubeUrl', 'YouTube (a completar)', ''],
  ['address', 'Dirección de Casa Central', 'San Martín 864, San Miguel de Tucumán'],
  ['motto', 'Lema', 'Patrimonio de todos los universitarios'],
].map(([key, label, value]) => ({ key, label, value }));

export const AUTHORITIES = [
  ['Dra. Mirta Valeria Guzmán', 'Interventora General'],
  ['Dra. Mariana Uasuf', 'Subinterventora, Área Auditoría Médica'],
  ['Dra. María Fernanda Prado', 'Subinterventora, Área de Asuntos Jurídicos'],
  ['CPN Cecilia Huerta Macchiarola', 'Gerente General'],
].map(([name, position], order) => ({ name, position, order }));

const { WhatsApp, Phone, Email, Web } = ChannelType;
export const CHANNELS = (
  [
    ['Conmutador de Casa Central', 'general', Phone, '381 484-1300'],
    ['Correo general', 'general', Email, 'contacto@asunt.org.ar'],
    ['Afiliaciones', 'afiliaciones', WhatsApp, '381 574-8568', 'Solo mensajes'],
    ['Correo de Afiliaciones', 'afiliaciones', Email, 'afiliacionesasunt@gmail.com'],
    ['Autorización de órdenes', 'autorizaciones', WhatsApp, '381 530-4726', 'Solo mensajes, de 07:30 a 14:30'],
    ['Auditoría Médica', 'auditoria', WhatsApp, '381 464-7422', 'Solo mensajes'],
    ['Correo de Auditoría Médica', 'auditoria', Email, 'auditoriamedica@asunt.org.ar'],
    ['Auditoría Odontológica', 'odontologia', Phone, '381 484-1301'],
    ['Jubilados con doble cobertura', 'jubilados', WhatsApp, '381 574-5846', 'De 07:30 a 14:30'],
    ['Plan de Discapacidad', 'discapacidad', WhatsApp, '381 574-8611', 'Solo mensajes'],
    ['Laboratorio de Análisis Clínicos', 'laboratorio', WhatsApp, '381 574-6855', 'También recibe llamadas'],
    ['Centro Médico Marchese', 'centros', WhatsApp, '381 583-2936', 'También recibe llamadas'],
    ['Centro Médico Alvarado', 'centros', WhatsApp, '381 629-1574'],
    ['Centro Médico Sabín', 'centros', WhatsApp, '381 210-0365'],
    ['Farmacia Alvarado', 'farmacias', WhatsApp, '381 574-6677'],
    ['Farmacia Sabín', 'farmacias', WhatsApp, '381 633-5911', 'Disponibilidad de medicamentos'],
    ['Afiliados de Aguilares', 'interior', WhatsApp, '381 351-4628', 'Línea exclusiva'],
    ['Ambulancia SOREMER · San Miguel de Tucumán', 'emergencias', Phone, '0800-888-0412'],
    ['Ambulancia SOREMER · San Miguel de Tucumán', 'emergencias', Phone, '381 431-1446', 'Línea alternativa'],
    ['Ambulancia SOREMER · Concepción', 'emergencias', Phone, '0810-777-7676'],
    ['Ambulancia SOREMER · Concepción', 'emergencias', Phone, '03865 42-1386', 'Línea alternativa'],
    ['Universal Assistance', 'viajeros', Phone, '0800-999-6400', 'Emergencias en viaje dentro del país'],
    ['Universal Assistance · Buenos Aires', 'viajeros', Phone, '011 4323-7700', 'Emergencias en viaje dentro del país'],
    ['Soporte de la app', 'soporte', Email, 'computos@asunt.org.ar'],
    ['Liquidaciones', 'prestadores', Email, 'morfila@asunt.org.ar'],
    ['Página de Facebook', 'redes', Web, 'https://www.facebook.com/accionsocialunt'],
  ] as [string, string, ChannelType, string, string?][]
).map(([label, group, type, value, note], order) => ({ label, group, type, value, note: note ?? null, order }));

export const DOCUMENTS = (
  [
    ['Formulario de afiliación al PAS', 'afiliaciones', `${UPLOADS}/2026/08/Form-Ingreso-PAS-Mod.pdf`],
    ['Formulario de débito en cuenta', 'afiliaciones', `${UPLOADS}/2016/05/FORMULARIO-DEBITO-EN-CUENTA-ASUNT.pdf`],
    ['Ingreso de afiliados optativos, graduados y adherentes', 'reglamentos', `${UPLOADS}/2021/05/normativa-ingreso-optativos.pdf`],
    ['Reglamento de desafiliación', 'reglamentos', `${UPLOADS}/2019/07/Res.-NA164-C-2019-Reglamento-de-Desafiliacion-de-ASUNT.pdf`],
    ['Estatuto de ASUNT (Res. 491/2022 del Consejo Superior)', 'estatuto', `${UPLOADS}/2023/03/R491_HCSUNT_-2022_NUEVO_ESTATUTO_DE_ASUNT.pdf`],
    ['Guía para autorizar prácticas en línea', 'autorizaciones', `${UPLOADS}/2026/04/ASUNT-autorizacion-afiliados.pdf`],
    ['F 20.1 · Ingreso al Plan de Discapacidad', 'discapacidad', `${UPLOADS}/2016/11/F-20.1-Formulario-de-Ingreso-Plan-de-Discapacidad.pdf`],
    ['F 20.5 · Solicitud de prácticas prestacionales', 'discapacidad', `${UPLOADS}/2020/06/F-20.5-Formulario-de-solicitud-de-pr%C3%83%C2%A1cticas-prestacionales-Plan-de-Discapacidad.pdf`],
    ['F 20.6 · Conformidad', 'discapacidad', `${UPLOADS}/2016/11/F-20.6-Formulario-de-conformidad-Plan-de-Discapacidad.pdf`],
    ['F 20.7 · Historia clínica', 'discapacidad', `${UPLOADS}/2016/11/F-20.7-Formulario-de-Historia-cl%C3%83%C2%ADnica-Plan-de-Discapacidad.pdf`],
    ['F 20.8 · Acta acuerdo', 'discapacidad', `${UPLOADS}/2016/11/F-20.8-Formulario-de-Acta-acuerdo-Plan-de-Discapacidad.pdf`],
    ['Planilla de asistencia', 'discapacidad', `${UPLOADS}/2016/05/PLANILLA-DE-ASISTENCIA.pdf`],
    ['Planilla de presentación de facturación', 'prestadores', `${UPLOADS}/2020/04/planilla-presentaci%C3%83%C2%B3n-prestadores.xlsx`],
    ['Formulario de emergencias', 'prestadores', `${UPLOADS}/2016/05/Formulario-Emergencias.pdf`],
    ['F 20.2 · Ingreso de prestador, persona física (Discapacidad)', 'prestadores', `${UPLOADS}/2016/11/F-20.2-Formulario-de-ingreso-Persona-F%C3%83%C2%ADsica-Plan-de-Discapacidad.pdf`],
    ['F 20.4 · Ingreso de prestador, persona jurídica (Discapacidad)', 'prestadores', `${UPLOADS}/2016/11/F-20.4-Formulario-de-ingreso-Persona-Jur%C3%83%C2%ADdica-Plan-de-Discapacidad.pdf`],
    ['Análisis que se realizan en el laboratorio', 'laboratorio', 'https://drive.google.com/file/d/1eSb2OMiKn8UJitruOBsvIyY7pTG2uUNU/view'],
    ['Horarios de recepción y extracción de muestras', 'laboratorio', 'https://drive.google.com/file/d/1H-Jn1qWfvBZyd2Bywaq9uIbY9Hx0UM4_/view'],
    ['Toma de muestras de Bacteriología', 'laboratorio', 'https://drive.google.com/file/d/1POFUl9vnAAyle5Ll7a4RG9LPTnGItbO1/view'],
    ['Indicaciones de Química Clínica', 'laboratorio', 'https://drive.google.com/file/d/1xU4xoi51y9D8oU75bMhVxXptvf3-0XOQ/view'],
    ['Indicaciones de Endocrinología', 'laboratorio', 'https://drive.google.com/file/d/1XwTGmiJNbXkVqzp5AynKp8jveYphBv8x/view'],
    ['Integrantes del laboratorio', 'laboratorio', 'https://drive.google.com/file/d/1ql2INW2ddh1R6Vx2zgj32aEpDmx7lxoc/view'],
    ['Red de farmacias externas', 'farmacias', 'https://drive.google.com/file/d/1YY5ExgRELgv9rTspj2scHnP_BowstWte/view'],
  ] as [string, string, string][]
).map(([title, category, url], order) => ({ title, category, url, order }));

export const PLACES = [
  {
    title: 'Centro Médico Dr. Esteban Marchese', slug: 'marchese', kind: PlaceKind.MedicalCenter, address: 'Chacabuco 42', whatsapp: '381 583-2936', phone: null,
    summary: 'Los especialistas atienden por orden de llegada y con turnos programados. Si vivís en el interior o tenés una discapacidad, podés pedir turno por teléfono. Los teléfonos fijos están fuera de servicio.',
    hours: OpeningHours.weekdays('08:00', '17:30'), mapUrl: map('Chacabuco 42'),
    scheduleSources: [
      { label: 'Planilla 1', url: `${UPLOADS}/2026/07/asunt-horario-especialistas-centro-marchese-1.png` },
      { label: 'Planilla 2', url: `${UPLOADS}/2026/11/asunt-centro-marchese-2.png` },
      { label: 'Planilla 3', url: `${UPLOADS}/2026/07/asunt-horario-especialistas-centro-marchese-3.png` },
    ],
  },
  {
    title: 'Centro Médico Dr. Carlos Alvarado', slug: 'alvarado', kind: PlaceKind.MedicalCenter, address: 'Av. Benjamín Aráoz 782, Centro Prebisch de la UNT', phone: '381 421-0610', whatsapp: '381 629-1574',
    summary: 'Los especialistas atienden por orden de llegada.',
    hours: OpeningHours.weekdays('08:00', '14:30'), mapUrl: map('Av. Benjamín Aráoz 782'),
    scheduleSources: [{ label: 'Planilla', url: `${UPLOADS}/2026/08/centro-alvarado-asunt.png` }],
  },
  {
    title: 'Centro Médico Dr. Alberto Sabín', slug: 'sabin', kind: PlaceKind.MedicalCenter, address: 'Av. Kirchner 1800, Centro Herrera de la UNT', phone: null, whatsapp: '381 210-0365',
    summary: 'Los especialistas atienden con turno programado. Oftalmología y Endocrinología se atienden en el Centro Marchese.',
    hours: OpeningHours.weekdays('08:00', '14:30'), mapUrl: map('Av. Kirchner 1800'),
    scheduleSources: [
      { label: 'Especialidades', url: `${UPLOADS}/2026/11/horario-asunt-centro-medico-sabin-2026.png` },
      { label: 'Odontología', url: `${UPLOADS}/2026/11/horario-asunt-centro-medico-sabin-odontologia-2026.png` },
    ],
  },
  { title: 'Farmacia Casa Central', slug: 'farmacia-casa-central', kind: PlaceKind.Pharmacy, address: 'San Martín 864', phone: '381 484-1300', whatsapp: null, summary: 'Planes especiales: de 07:30 a 13:30.', hours: OpeningHours.weekdays('07:30', '14:30'), mapUrl: map('San Martín 864') },
  { title: 'Farmacia Alvarado', slug: 'farmacia-alvarado', kind: PlaceKind.Pharmacy, address: 'Av. Benjamín Aráoz 782', phone: '381 421-0674', whatsapp: '381 574-6677', summary: null, hours: OpeningHours.weekdays('07:30', '14:00'), mapUrl: map('Av. Benjamín Aráoz 782') },
  { title: 'Farmacia Sabín', slug: 'farmacia-sabin', kind: PlaceKind.Pharmacy, address: 'Av. Kirchner 1800', phone: null, whatsapp: '381 633-5911', summary: 'Por WhatsApp te informan la disponibilidad de medicamentos.', hours: OpeningHours.weekdays('07:30', '14:00'), mapUrl: map('Av. Kirchner 1800') },
  { title: 'Óptica ASUNT', slug: 'optica', kind: PlaceKind.Optical, address: 'San Martín 864', phone: '381 484-1300', whatsapp: null, summary: null, hours: OpeningHours.weekdays('07:30', '14:00'), mapUrl: map('San Martín 864') },
  { title: 'Laboratorio de Análisis Clínicos', slug: 'laboratorio', kind: PlaceKind.Laboratory, address: 'San Martín 864', phone: null, whatsapp: '381 574-6855', summary: null, hours: OpeningHours.weekdays('07:30', '14:00'), mapUrl: map('San Martín 864') },
  { title: 'Casa Central', slug: 'casa-central', kind: PlaceKind.Office, address: 'San Martín 864', phone: '381 484-1300', whatsapp: null, summary: 'Afiliaciones, autorizaciones, auditoría y mesa de entradas.', hours: OpeningHours.weekdays('07:30', '14:30'), mapUrl: map('San Martín 864') },
].map((place, order) => ({ ...published, ...place, order }));

/** Transcripción de las planillas publicadas como imagen (jul.–nov. 2026). Nombres tal como figuran. */
const SCHEDULES: Record<string, string> = {
  marchese: `
Cardiología|Dr. Vázquez Gustavo|2,4 15:00-17:00
Cardiología|Dr. Muntaner Juan|3,5 11:00-12:30
Cardiología|Dr. Roggia Rubén|1 08:00-10:00
Clínica Médica|Dra. Grondona Huerto|1,3,5 10:00-13:00;4 14:00-16:00
Clínica Médica|Dr. Mendilaharzu Javier|4 09:30-13:30
Clínica Médica|Dra. Ragone Silvia|3,4 08:00-09:30
Clínica Médica|Dra. Chaban Paula|1,3 14:30-16:30
Clínica Médica|Dr. Bazán Jesús|2,5 15:30-17:30
Clínica Médica y Hematología|Dra. Rojas Andrea|1,2,5 08:30-10:00
Dermatología|Dra. Álvarez Edda|1,4 08:00-12:00
Endocrinología|Dra. Guerrero Julieta|1,4,5 09:00-12:00
Fisiatría|Lic. Medina Martín|1,2,3,4,5 08:00-12:30
Fisiatría|Lic. Poll Patricio|1,2,3,4,5 13:30-17:30
Ginecología|Dra. Perseguino Sofía|2 15:00-17:30
Ginecología|Dra. Moreno Patricia|2,4 08:30-10:30
Neurología|Dr. Martínez Miguel|1,4 08:00-10:00
Oftalmología|Dra. Minetti Verónica|1,4 09:00-12:00
Otorrinolaringología|Dra. Egues Ma. Esther|1,3,5 08:00-09:30
Pediatría|Dra. Usandivaras Adriana|1,3,4,5 14:30-17:00
Pediatría|Dr. Molina Máximo|2 13:30-15:00
Psicología|Lic. Cruz Viviana|1,2,3,4 08:00-13:00
Psicología|Lic. Bonano Alejandra|4,5 09:15-12:30
Psicología|Lic. Argañaraz Silvana|1,2,3 08:00-12:30
Traumatología|Dr. León Sergio|1,3 13:00-15:00
Traumatología|Dr. Cheade Ricardo|2 11:00-13:00;3 09:30-12:30;4 10:00-12:00
Traumatología|Dr. Maza Lescano Pablo|1,4 11:00-13:00
Urología|Dr. Djivilekian Nicolás|2 12:00-13:30;5 09:00-10:30`,
  alvarado: `
Cardiología y Clínica Médica|Dr. Salazar, Néstor Raúl|1,2 08:00-10:30
Clínica Médica|Dr. Usandivaras Carlos|1,2,3,4 11:00-13:00
Clínica Médica|Dra. Ragone Silvia|5 08:00-09:30
Clínica Médica|Dr. Mendilaharzu Javier|5 09:30-13:30
Pediatría|Dr. Ramasco Padilla A.|1,2,3,4,5 10:00-12:00
Psicología|Lic. Argañaraz Silvana|4,5 08:30-12:30`,
  sabin: `
Cardiología|Dr. Roggia Rubén|2,5 08:00-10:00
Clínica Médica|Dra. Cerisuola Gabriela|1,2,3,4,5 07:30-12:30
Clínica Médica|Dr. Usandivaras Carlos|1,3,4 08:00-10:00
Clínica Médica|Dra. Ragone Silvia|1,2,3,4,5 10:00-12:00
Clínica Médica|Dr. Mendilaharzu Javier|2 11:00-14:00
Dermatología|Dra. Álvarez Edda|2 08:00-11:00
Gastroenterología|Dr. Djivikenian|5 08:30-09:30
Ginecología|Dra. Perseguino Sofía|5 09:00-11:30
Neumonología|Dra. Coronel Mirta|4 08:00-10:00
Traumatología|Dr. León Sergio|1 11:00-13:00
Odontología|Paetow Silvia|1,2,3,4,5 07:30-12:30
Odontología|David Yolanda|1,2,3,4,5 07:30-12:30
Odontología|Rodríguez Silvia|1,2,3,4,5 09:30-14:30`,
};

function parseHours(text: string): WeeklyHours {
  const hours: Record<string, { from: string; to: string }[]> = {};
  for (const group of text.split(';')) {
    const [days = '', range = ''] = group.split(' ');
    const [from = '', to = ''] = range.split('-');
    for (const day of days.split(',')) (hours[day] ??= []).push({ from, to });
  }
  return hours as WeeklyHours;
}

export const PRACTITIONERS = Object.entries(SCHEDULES).flatMap(([place, text]) =>
  text.trim().split('\n').map((line) => {
    const [specialty = '', name = '', hours = ''] = line.split('|');
    return { place, specialty, name, hours: parseHours(hours) };
  }),
);

export const PLANS = [
  {
    title: 'Plan Asistencial Solidario', slug: 'pas', audience: 'Afiliados que quieren ampliar su cobertura', href: '/prestaciones/planes/pas',
    summary: 'Suma cobertura del 100% en internación, cirugías y prácticas de mayor complejidad.',
    features: [
      ['Consultas en centros propios', '100%'], ['Internación', '100%, sin topes'], ['Alta complejidad', '100%, con autorización previa'],
      ['Medicamentos ambulatorios', '44% en farmacias ASUNT · 40% en externas'], ['Odontología', '100% en centros propios'], ['Prevención', 'Vacunas del Programa Nacional: 100%'],
    ],
  },
  {
    title: 'Plan Joven', slug: 'joven', audience: 'Egresados universitarios y su grupo familiar, de 18 a 35 años', href: '/prestaciones/planes/joven',
    summary: 'Cobertura integral con atención personalizada para quienes recién se reciben.',
    features: [['Consultas en centros propios', 'Cobertura ambulatoria'], ['Internación', 'Incluida'], ['Alta complejidad', 'Incluida'], ['Medicamentos ambulatorios', 'Incluidos'], ['Odontología', 'A consultar'], ['Prevención', 'Planes de prevención']],
  },
  {
    title: 'Plan de Discapacidad', slug: 'discapacidad', audience: 'Personas con Certificado Único de Discapacidad', href: '/prestaciones/planes/discapacidad',
    summary: 'Cobertura integral de las prestaciones de la Ley 24.901, sin pago de coseguros.',
    features: [['Consultas en centros propios', 'Incluidas, sin coseguro'], ['Internación', 'Incluida'], ['Alta complejidad', 'Incluida'], ['Medicamentos ambulatorios', 'Incluidos'], ['Odontología', 'A consultar'], ['Prevención', 'Rehabilitación, traslados, prótesis y órtesis']],
  },
].map((plan, order) => ({ ...published, ...plan, order, features: plan.features.map(([name, value]) => ({ name, value })) }));

/** Portada inicial. Las fotos son provisorias, de Unsplash (ver apps/web/public/portada/CREDITOS.md). */
export const SLIDES = [
  {
    title: 'Tu credencial, siempre en el celular', kind: SlideKind.App, color: SlideColor.Azul,
    text: 'Mostrala en la consulta, pedí autorizaciones y seguí tus trámites desde la app de ASUNT.',
    ctaLabel: 'Conocer la app', ctaHref: '/afiliados/app',
    imageUrl: '/portada/celular.webp', imageAlt: 'Una mujer mayor mira su celular y sonríe.',
    highlights: ['Credencial digital', 'Autorizaciones en línea'],
  },
  {
    title: 'Médico por videollamada, las 24 horas', kind: SlideKind.Photo, color: SlideColor.Petroleo,
    text: 'Consultá desde tu casa, sin turno y sin costo para afiliados.',
    ctaLabel: 'Cómo usar Telemedicina', ctaHref: '/afiliados/telemedicina',
    imageUrl: '/portada/videollamada.webp', imageAlt: 'Un médico atiende a una paciente por videollamada desde su consultorio.',
    highlights: ['Las 24 horas', 'Sin costo', 'Sin límite de consultas'],
  },
  {
    title: 'Tres centros médicos propios', kind: SlideKind.Live, color: SlideColor.Verde,
    text: 'Consultas con cobertura del 100%. Mirá qué especialidades atienden hoy y en qué horario.',
    ctaLabel: 'Ver médicos y horarios', ctaHref: '/prestaciones/centros-medicos',
    imageUrl: '/portada/medico.webp', imageAlt: 'Una médica conversa con un paciente mayor en el consultorio.',
    highlights: ['Cobertura del 100%'],
  },
  {
    title: 'Novedades de ASUNT', kind: SlideKind.News, color: SlideColor.Terracota,
    text: null, ctaLabel: 'Leer la noticia', ctaHref: '/noticias',
    imageUrl: null, imageAlt: null, highlights: [],
  },
  {
    title: 'Descuentos para afiliados', kind: SlideKind.Benefits, color: SlideColor.Borravino,
    text: 'Comercios de Tucumán con descuentos presentando el DNI y la credencial digital.',
    ctaLabel: 'Ver los beneficios', ctaHref: '/beneficios',
    imageUrl: '/portada/compras.webp', imageAlt: 'Dos mujeres mayores hacen compras en un almacén.',
    highlights: ['Con DNI y credencial digital'],
  },
  {
    title: 'Sumate a la obra social universitaria', kind: SlideKind.Photo, color: SlideColor.Petroleo,
    text: 'Conocé quiénes pueden afiliarse, los requisitos y los formularios.',
    ctaLabel: 'Cómo afiliarme', ctaHref: '/afiliados/afiliaciones',
    imageUrl: '/portada/estudiantes.webp', imageAlt: 'Un grupo de estudiantes universitarios se saca una foto en el aula.',
    highlights: ['Requisitos y formularios', 'Estudiantes hasta los 25 años'],
  },
].map((slide, order) => ({ ...slide, order, ...published }));
