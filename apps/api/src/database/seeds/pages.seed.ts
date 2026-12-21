import { type Block, PlaceKind, Section, Tone } from '@asunt/contracts';

export interface PageSeed {
  title: string;
  slug: string;
  intro?: string;
  section?: Section;
  tone?: Tone;
  nav?: boolean;
  blocks?: Block[];
  children?: PageSeed[];
}

const APP = 'https://asunt-app.bymovi.com/#/welcome';
const CARTILLA = 'https://asunt-app.bymovi.com/#/providers';
const channels = (group: string, title = 'Contacto del área'): Block => ({ type: 'channels', title, group });
const appCta = (title: string, text: string): Block => ({ type: 'cta', title, text, label: 'Abrir la app', href: APP });
const sober = { tone: Tone.Sober };

const members: PageSeed = {
  title: 'Afiliados', slug: 'afiliados', section: Section.Members,
  intro: 'Altas, renovaciones, autorizaciones y trámites en línea.',
  children: [
    {
      title: 'Afiliaciones', slug: 'afiliaciones', intro: 'Quiénes pueden formar parte de ASUNT y cómo empezar.',
      blocks: [
        {
          type: 'cards', title: '¿Quién puede afiliarse?', items: [
            { tag: 'Titulares', title: 'Personal de la UNT', text: 'Y de reparticiones ligadas: Fundación Miguel Lillo, Canal 10 y Estación Experimental.' },
            { tag: 'Titulares', title: 'Jubilados y pensionados', text: 'De la UNT o de sus reparticiones ligadas.', href: '/afiliados/jubilados' },
            { tag: 'Titulares', title: 'Graduados', text: 'De la UNT y también de otras instituciones.' },
            { tag: 'Beneficiarios', title: 'Hijos que estudian', text: 'De 21 a 25 años inclusive, con estudios superiores en curso.', href: '/afiliados/estudiantes' },
            { tag: 'Adherentes', title: 'Familiares del titular', text: 'Padres, hermanos, hijos y nietos, según condiciones de ingreso.', href: '/afiliados/adherentes' },
          ],
        },
        { type: 'places', title: 'Atención en Casa Central', kind: PlaceKind.Office },
        channels('afiliaciones', 'Consultá requisitos y valores'),
        { type: 'documents', title: 'Formularios', category: 'afiliaciones' },
      ],
    },
    {
      title: 'Reafiliación', slug: 'reafiliacion', intro: '¿Fuiste parte de ASUNT y querés volver? Escribinos y te contamos los pasos.',
      blocks: [
        { type: 'pending', channelGroup: 'afiliaciones', note: 'ASUNT debe enviar: requisitos, plazos, carencias y documentación para reafiliarse. El sitio anterior no tenía esta información.' },
        { type: 'documents', title: 'Normativa relacionada', category: 'reglamentos' },
      ],
    },
    {
      title: 'Jubilados', slug: 'jubilados', intro: 'La cobertura continúa después de la jubilación.',
      blocks: [
        {
          type: 'faq', title: 'Preguntas frecuentes', items: [
            { question: '¿Cómo pago mi cuota sin venir todos los meses?', answer: 'Podés adherirte al débito en cuenta. Una vez adherido, la cuota se paga sola y no necesitás acercarte a Casa Central.' },
            { question: '¿Por qué cambia el valor de la cuota?', answer: 'Se actualiza en los meses en que el Gobierno Nacional otorga aumentos, en el mismo porcentaje. No tenés que hacer ningún trámite.' },
            { question: '¿Me pueden pedir el recibo de haberes?', answer: 'Sí. Afiliaciones puede citarte para controlar diferencias. En ese caso, traé tu último recibo.' },
            { question: 'Tengo PAMI y ASUNT, ¿a quién consulto?', answer: 'Hay una oficina que gestiona los servicios para afiliados con doble cobertura. Escribile por WhatsApp de lunes a viernes, de 07:30 a 14:30.' },
          ],
        },
        channels('jubilados', 'Oficina de doble cobertura'),
        channels('afiliaciones', 'Afiliaciones'),
        { type: 'documents', title: 'Formularios', category: 'afiliaciones' },
      ],
    },
    {
      title: 'Estudiantes', slug: 'estudiantes', intro: 'Si tenés entre 21 y 25 años y estudiás, podés seguir como beneficiario directo del titular.',
      blocks: [
        {
          type: 'checklist', title: 'Qué presentar cada año', intro: 'Para carreras de nivel superior reconocidas por el Ministerio de Educación.', items: [
            'Constancia de alumno regular del año en curso. Si sos ingresante, la constancia que lo indique.',
            'Certificado de actividad académica (analítico) con dos materias aprobadas en el último período.',
            'Negativa de ANSES actualizada. Se obtiene en anses.gob.ar.',
          ],
        },
        { type: 'notice', tone: 'warning', title: 'Fechas', text: 'En 2026 el plazo cerró el 30 de abril. La fecha del próximo período se anuncia en Noticias. Quien no presenta la documentación pasa a ser afiliado adherente, para no perder la cobertura.' },
        appCta('Hacelo desde el celular', 'Entrá a la app y elegí el botón Trámites. También podés presentarlo en Afiliaciones, en Casa Central.'),
        channels('afiliaciones'),
      ],
    },
    {
      title: 'Adherentes', slug: 'adherentes', intro: 'Sumá a tu familia a la cobertura.',
      blocks: [
        { type: 'checklist', title: 'Quiénes pueden adherirse', items: ['Padres del titular', 'Hermanos del titular', 'Hijos del titular', 'Nietos del titular'] },
        { type: 'notice', tone: 'info', text: 'El ingreso tiene límites de edad y condiciones. Consultalos con Afiliaciones antes de iniciar el trámite.' },
        { type: 'documents', title: 'Normativa', category: 'reglamentos' },
        channels('afiliaciones'),
      ],
    },
    {
      title: 'Autorizaciones', slug: 'autorizaciones', intro: 'La mayoría se resuelve en línea, sin pasar por Casa Central.',
      blocks: [
        {
          type: 'steps', title: 'Cómo entrar por primera vez', items: [
            { title: 'Abrí la app', text: 'En el celular o en la computadora.' },
            { title: 'Escribí tu DNI', text: 'Es tu usuario. Puede entrar el titular o cada integrante del grupo familiar.' },
            { title: 'Generá tu contraseña', text: 'Tocá “¿Olvidaste tu contraseña?” y seguí los pasos que llegan a tu correo. Revisá también el correo no deseado.' },
            { title: '¿No reconoce tu usuario?', text: 'Escribí a computos@asunt.org.ar para registrar tu correo.' },
          ],
        },
        appCta('Autorizá en línea', 'El copago se abona directamente al prestador.'),
        channels('autorizaciones'),
      ],
      children: [
        {
          title: 'Consultas médicas', slug: 'consultas-medicas', intro: 'Emití tu orden de consulta en minutos.',
          blocks: [
            {
              type: 'steps', title: 'En línea', items: [
                { title: 'Ingresá a la app', text: 'Con tu DNI y contraseña.' },
                { title: 'Pedí la orden de consulta', text: 'El sistema te muestra el copago a pagar.' },
                { title: 'Guardá el código de autorización', text: 'Es lo que le das al prestador al momento de la consulta.' },
              ],
            },
            { type: 'notice', tone: 'info', text: 'Ya no hace falta pedir recetarios. Desde diciembre de 2026 ASUNT anunció el uso del Token de Seguridad para consultas y estudios.' },
            appCta('Pedí tu orden', 'Disponible en Android, iPhone y web.'),
            { type: 'checklist', title: 'Si preferís venir', intro: 'Casa Central, por orden de llegada, de lunes a viernes de 07:30 a 14:30.', items: ['Carnet de afiliado', 'Prescripción médica con historia clínica', 'Estudios previos, si la orden es para alta complejidad'] },
            channels('autorizaciones'),
          ],
        },
        {
          title: 'Prácticas', slug: 'practicas', intro: 'Estudios, tratamientos y cirugías: qué se autoriza en línea y qué revisa Auditoría Médica.',
          blocks: [
            {
              type: 'cards', title: 'Se autorizan en línea', items: [
                { title: 'Prácticas bioquímicas' }, { title: 'Diagnóstico por imágenes' }, { title: 'Psicología' }, { title: 'Fonoaudiología' }, { title: 'Kinesiología' },
              ],
            },
            appCta('Autorizá tu práctica', 'Si el sistema la rechaza, acercate a Casa Central.'),
            { type: 'notice', tone: 'warning', title: 'Cirugías programadas', text: 'Pedí la autorización con 72 horas de anticipación.' },
            { type: 'checklist', title: 'Para autorizar una cirugía', items: ['Carnet de afiliado', 'Historia clínica detallada que justifique el procedimiento', 'Estudios previos', 'Pedido de la práctica en hoja con membrete del sanatorio'] },
            { type: 'checklist', title: 'Para estudios de alta complejidad', items: ['Historia clínica detallada con diagnóstico presuntivo', 'Estudios complementarios: radiografías, ecografías, análisis, resonancias, tomografías o eco Doppler'] },
            channels('auditoria', 'Auditoría Médica'),
            { type: 'documents', title: 'Guía en PDF', category: 'autorizaciones' },
          ],
        },
        {
          title: 'Medicamentos', slug: 'medicamentos', intro: 'Cómo acceder a tu cobertura y renovar un plan.',
          blocks: [
            {
              type: 'coverage', title: 'Cobertura en farmacias propias', items: [
                { name: 'Planes especiales', value: '100%' },
                { name: 'Enfermedades crónicas', value: '70%', detail: 'Para pacientes empadronados.' },
              ],
            },
            {
              type: 'steps', title: 'Para entrar a un plan o renovarlo', items: [
                { title: 'Pedí la prescripción al especialista', text: 'Tiene que ser actual y tener diagnóstico, fecha y datos completos.' },
                { title: 'Presentala para su aprobación', text: 'Podés iniciar el trámite desde la app.' },
                { title: 'Retirá con receta de tu médico de cabecera', text: 'Puede hacerte recetas posdatadas por hasta tres meses.' },
              ],
            },
            appCta('Iniciá el trámite', 'Los trámites de medicamentos están en la app.'),
            { type: 'cards', title: 'Información relacionada', items: [{ title: 'Farmacias y horarios', href: '/prestaciones/farmacias' }, { title: 'Enfermedades crónicas', href: '/prestaciones/planes/enfermedades-cronicas' }] },
          ],
        },
      ],
    },
    {
      title: 'App', slug: 'app', intro: 'Credencial, autorizaciones y trámites desde el celular.',
      blocks: [
        {
          type: 'cards', title: 'Qué podés hacer', items: [
            { title: 'Mostrar tu credencial digital' }, { title: 'Pedir órdenes de consulta' }, { title: 'Autorizar estudios' }, { title: 'Buscar en la cartilla' }, { title: 'Hacer trámites de afiliación y medicamentos' }, { title: 'Hablar con un médico por telemedicina', href: '/afiliados/telemedicina' },
          ],
        },
        {
          type: 'cards', title: 'Descargala', items: [
            { tag: 'Android', title: 'Google Play', href: 'https://play.google.com/store/apps/details?id=com.webexport.asunt' },
            { tag: 'iPhone', title: 'App Store', href: 'https://apps.apple.com/ar/app/asunt/id6795752183' },
            { tag: 'Computadora', title: 'Versión web', href: APP },
          ],
        },
        {
          type: 'faq', title: 'Token de Seguridad', items: [
            { question: '¿Qué es?', answer: 'Un código que confirma que sos vos quien usa la cobertura. Protege tus datos y tus gestiones.' },
            { question: '¿Cómo lo obtengo?', answer: 'En la app, abrí el menú, elegí Token y tocá “Activar Token”. El código aparece en pantalla.' },
            { question: '¿Cuándo se usa?', answer: 'En prácticas ambulatorias: consultas médicas o psicológicas, laboratorio y estudios por imágenes. ASUNT anunció que es obligatorio desde el 1 de diciembre de 2026.' },
            { question: '¿Quiénes no lo necesitan?', answer: 'Los afiliados mayores de 70 años. Tampoco se pide en emergencias ni internaciones.' },
          ],
        },
        channels('soporte', '¿Problemas para entrar?'),
      ],
    },
    {
      title: 'Telemedicina', slug: 'telemedicina', intro: 'Consultas médicas las 24 horas, sin límite y sin costo.',
      blocks: [
        {
          type: 'steps', title: 'Cómo consultar', items: [
            { title: 'Entrá a la app de ASUNT' }, { title: 'Tocá Telemedicina', text: 'La primera vez creás un usuario.' }, { title: 'Elegí el servicio', text: 'También podés recibir recetas y órdenes de estudio digitales.' },
          ],
        },
        appCta('Consultá ahora', 'La cobertura es 100% a cargo de ASUNT.'),
        {
          type: 'cards', title: 'Servicios disponibles', items: [
            { tag: 'Medicina', title: 'Medicina general' }, { tag: 'Medicina', title: 'Cardiología' }, { tag: 'Medicina', title: 'Endocrinología' }, { tag: 'Medicina', title: 'Pediatría' }, { tag: 'Medicina', title: 'Ginecología y obstetricia' }, { tag: 'Medicina', title: 'Sexología' },
            { tag: 'Bienestar', title: 'Psicología' }, { tag: 'Bienestar', title: 'Nutrición' }, { tag: 'Bienestar', title: 'Salud del sueño' }, { tag: 'Bienestar', title: 'Mindfulness y meditación' },
            { tag: 'Vida diaria', title: 'Educación financiera' }, { tag: 'Vida diaria', title: 'Veterinaria' },
          ],
        },
        { type: 'notice', tone: 'warning', text: 'Ante una emergencia no uses telemedicina: llamá al servicio de ambulancias.' },
      ],
    },
  ],
};

const services: PageSeed = {
  title: 'Prestaciones', slug: 'prestaciones', section: Section.Services,
  intro: 'Centros propios, farmacias, laboratorio y planes para cada etapa.',
  children: [
    {
      title: 'Centros médicos', slug: 'centros-medicos', intro: 'Tres centros propios con cobertura del 100%. Consultá profesionales, días y horarios.',
      blocks: [
        { type: 'places', kind: PlaceKind.MedicalCenter },
        {
          type: 'richText', title: 'Odontología sin costo', html: '<p>La atención odontológica es gratuita en los centros Marchese y Sabín. Solo necesitás tu carnet.</p><ul><li>Operatoria dental</li><li>Cirugía menor</li><li>Odontopediatría</li><li>Periodoncia</li></ul>',
        },
        channels('odontologia', 'Auditoría Odontológica'),
      ],
    },
    {
      title: 'Farmacias', slug: 'farmacias', intro: 'Tres farmacias propias y una red en toda la provincia.',
      blocks: [
        { type: 'places', title: 'Farmacias propias', kind: PlaceKind.Pharmacy },
        {
          type: 'coverage', title: 'Cobertura', items: [
            { name: 'Planes especiales', value: '100%', detail: 'Se retiran en farmacias propias.' },
            { name: 'Enfermedades crónicas', value: '70%', detail: 'Para pacientes empadronados, en farmacias propias.' },
            { name: 'Materno infantil', value: 'Plan', detail: 'Beneficios para la mamá y el recién nacido.' },
            { name: 'Medicación ambulatoria', value: 'General' },
          ],
        },
        { type: 'richText', title: 'Red externa', html: '<p>Podés comprar en las farmacias de AFARTUC, Farmacias del Pueblo y la red Plazoleta. Ahí se incluyen la cobertura general y los planes materno e infantil.</p>' },
        { type: 'documents', title: 'Listado de la red', category: 'farmacias' },
        { type: 'notice', tone: 'info', text: 'Los horarios pueden cambiar durante el receso de invierno, enero y febrero.' },
      ],
    },
    {
      title: 'Laboratorio', slug: 'laboratorio', intro: 'Análisis clínicos en Casa Central, con resultados en tu WhatsApp o correo.',
      blocks: [
        {
          type: 'tubes', title: 'Horarios del laboratorio', items: [
            { label: 'Extracciones', from: '07:30', to: '09:30', note: 'Por orden de llegada. Sacá número.' },
            { label: 'Cortisol y ACTH', from: '07:30', to: '09:30', note: 'Después de las 09:30 no se reciben muestras, sin excepción.' },
            { label: 'Entrega de informes', from: '09:30', to: '14:00', note: 'Guardá la constancia que te dan.' },
            { label: 'Atención al público', from: '07:30', to: '14:00' },
          ],
        },
        { type: 'checklist', title: 'Antes de venir', items: ['Traé la orden autorizada: sin ella no se puede realizar el análisis', 'Consultá el valor del coseguro', 'Revisá las indicaciones de preparación de tu estudio'] },
        channels('laboratorio'),
        { type: 'documents', title: 'Indicaciones y listados', category: 'laboratorio' },
      ],
    },
    {
      title: 'Óptica', slug: 'optica', intro: 'Anteojos a menor precio en nuestra óptica propia.',
      blocks: [
        { type: 'places', kind: PlaceKind.Optical },
        {
          type: 'cards', title: 'Qué encontrás', items: [
            { title: 'Anteojos recetados', text: 'Armazones de distintos diseños y materiales.' }, { title: 'Cristales de todo tipo', text: 'Fotocromáticos, policarbonato, antirreflejo, bifocales y multifocales.' },
            { title: 'Anteojos de sol', text: 'También con graduación.' }, { title: 'Lentes de contacto', text: 'Descartables.' },
          ],
        },
        { type: 'richText', title: 'Formas de pago', html: '<p>Contado, descuento por planilla, débito automático o tarjetas Visa y Mastercard. Es un servicio exclusivo para afiliados: presentá tu carnet.</p>' },
      ],
    },
    {
      title: 'Prestadores externos', slug: 'prestadores-externos', intro: 'Buscá profesionales e instituciones por especialidad en la cartilla.',
      blocks: [
        { type: 'cta', title: 'Cartilla de prestadores', text: 'Se actualiza en la app y también se consulta desde la computadora.', label: 'Buscar en la cartilla', href: CARTILLA },
        { type: 'richText', html: '<p>Los consultorios externos funcionan por convenio con el Colegio Médico de la Provincia y con centros, clínicas y sanatorios adheridos.</p>' },
        channels('autorizaciones'),
      ],
    },
    {
      title: 'Planes', slug: 'planes', intro: 'Compará la cobertura de cada plan.',
      blocks: [{ type: 'plans', title: 'Compará los planes' }, channels('afiliaciones', 'Te ayudamos a elegir')],
      children: [
        {
          title: 'PAS', slug: 'pas', intro: 'Plan Asistencial Solidario: más cobertura cuando más se necesita.',
          blocks: [
            {
              type: 'coverage', title: 'Qué cubre', items: [
                { name: 'Internación clínica y quirúrgica', value: '100%', detail: 'Sin topes. Incluye medicamentos, descartables, honorarios, gastos sanatoriales y estudios. Requiere autorización previa.' },
                { name: 'Terapia intensiva, coronaria y neonatal', value: '100%', detail: 'Libre elección entre prestadores ASUNT. Requiere autorización previa.' },
                { name: 'Cirugía cardiovascular', value: '100%', detail: 'Con circulación extracorpórea, controles y prótesis valvulares nacionales. Requiere autorización previa.' },
                { name: 'Angioplastia coronaria', value: '100%', detail: 'Provisión de stent según normas de ASUNT. Requiere autorización previa.' },
                { name: 'Consultas en centros propios', value: '100%' },
                { name: 'Prácticas de mayor complejidad', value: '100%', detail: 'Ecodoppler transesofágico, cinecoronariografía y otras. Requiere autorización previa.' },
                { name: 'Internación psiquiátrica', value: '100%', detail: 'Hasta 60 días de internación aguda por año. Requiere autorización previa.' },
                { name: 'Vacunas', value: '100%', detail: 'Del Programa Nacional, en centros propios.' },
                { name: 'Otoamplífonos', value: '100% / 50%', detail: '100% hasta los 15 años; 50% en adultos, uno cada 3 años. Requiere autorización previa.' },
                { name: 'Prótesis no quirúrgicas y órtesis', value: '50%', detail: 'Nacionales. Requiere autorización previa.' },
                { name: 'Medicamentos ambulatorios', value: '44% / 40%', detail: '44% en farmacias ASUNT y 40% en externas, dentro del vademécum.' },
                { name: 'Prácticas no nomencladas', value: '40%', detail: 'Según Resolución 157/2024. Requiere autorización previa.' },
              ],
            },
            { type: 'documents', title: 'Sumate al PAS', category: 'afiliaciones' },
            channels('afiliaciones'),
          ],
        },
        {
          title: 'Joven', slug: 'joven', intro: 'Para egresados universitarios y su grupo familiar, de 18 a 35 años.',
          blocks: [
            { type: 'cards', title: 'Qué incluye', items: [{ title: 'Cobertura ambulatoria' }, { title: 'Internación' }, { title: 'Alta complejidad' }, { title: 'Planes de prevención' }, { title: 'Medicamentos' }] },
            { type: 'cta', title: '¿Te interesa?', text: 'Dejanos tus datos y un promotor se comunica con vos.', label: 'Escribinos', href: '/contacto/comunicate-con-nosotros' },
          ],
        },
        {
          title: 'Discapacidad', slug: 'discapacidad', ...sober, intro: 'Cobertura integral de las prestaciones de la Ley 24.901, sin pago de coseguros.',
          blocks: [
            { type: 'checklist', title: 'Qué cubre', items: ['Consultas médicas', 'Medicamentos', 'Tratamientos de rehabilitación', 'Traslados', 'Internación y alta complejidad', 'Prótesis y órtesis'] },
            { type: 'notice', tone: 'info', title: 'Atención en Casa Central', text: 'Martes, miércoles y jueves, de 08:00 a 13:30. El equipo te orienta sobre prestadores y autorizaciones.' },
            channels('discapacidad'),
            {
              type: 'checklist', title: 'Para ingresar al plan', items: [
                'Formulario de ingreso 20.1', 'Foto carnet 4×4', 'Fotocopia de la credencial de afiliado', 'Certificado Único de Discapacidad: original y copia autenticada', 'Historia clínica y pedido del médico de cabecera, en original', 'Nota solicitando el ingreso al plan',
              ],
            },
            { type: 'documents', title: 'Formularios', category: 'discapacidad' },
          ],
        },
        {
          title: 'Enfermedades crónicas', slug: 'enfermedades-cronicas', ...sober, intro: 'Continuidad en tu tratamiento, todos los meses.',
          blocks: [
            { type: 'coverage', title: 'Cobertura en medicamentos', items: [{ name: 'Pacientes empadronados', value: '70%' }, { name: 'Planes especiales', value: '100%' }] },
            { type: 'notice', tone: 'warning', text: 'La prescripción médica no puede tener más de 30 días.' },
            {
              type: 'steps', title: 'Cómo empadronarte o renovar', items: [
                { title: 'Prescripción del especialista', text: 'Actual, con diagnóstico y datos completos del paciente y del profesional.' },
                { title: 'Aprobación del plan', text: 'ASUNT revisa la documentación.' },
                { title: 'Retiro de la medicación', text: 'En farmacias propias, con receta de tu médico de cabecera. Puede emitir recetas posdatadas por hasta tres meses.' },
              ],
            },
            { type: 'places', title: 'Dónde retirar', kind: PlaceKind.Pharmacy },
          ],
        },
      ],
    },
    {
      title: 'Clínicas y sanatorios', slug: 'clinicas-y-sanatorios', intro: 'Una red en toda la provincia para internación, cirugía y guardia.',
      blocks: [
        { type: 'notice', tone: 'warning', title: 'Sanatorio 9 de Julio', text: 'No es prestador de ASUNT para urgencias ni emergencias.' },
        { type: 'cta', title: 'Consultá la red vigente', text: 'La cartilla tiene el listado de instituciones con convenio.', label: 'Ver cartilla', href: CARTILLA },
        { type: 'cards', title: 'También te puede servir', items: [{ title: 'Autorizar una internación o cirugía', href: '/afiliados/autorizaciones/practicas' }, { title: 'Emergencias', href: '/prestaciones/emergencias' }] },
      ],
    },
    {
      title: 'Sepelio', slug: 'sepelio', ...sober, intro: 'Acompañamos a las familias con un servicio sin costo adicional.',
      blocks: [
        {
          type: 'cards', title: 'Empresas prestadoras', items: [
            { title: 'Empresa Flores', text: 'Pje. José Padilla 18, San Miguel de Tucumán. Servicio de sepelio, o cremación con sala velatoria.' },
            { title: 'Empresa San Agustín', text: 'Sarmiento 3902, Yerba Buena. Servicio de sepelio o servicio de cremación. Sala velatoria en Capital: 381 425-1022.' },
          ],
        },
        { type: 'checklist', title: 'Qué presentar', intro: 'El trámite se hace directamente en la empresa.', items: ['Carnet de afiliado de la persona fallecida', 'Para jubilados o adherentes: boleta de sueldo o recibo de pago'] },
        {
          type: 'faq', title: 'Qué incluye San Agustín', items: [
            { question: 'Servicio de sepelio', answer: 'Sala velatoria, servicio, excavación y parcela.' },
            { question: 'Servicio de cremación', answer: 'Retiro dentro de Tucumán, cremación y entrega de la urna. No incluye sala velatoria, traslados desde otra provincia ni traslado de familiares.' },
            { question: '¿Se pueden usar los dos?', answer: 'No. La cobertura comprende una de las dos opciones.' },
          ],
        },
      ],
    },
    {
      title: 'Emergencias', slug: 'emergencias', ...sober, intro: 'Llamá a la ambulancia. Tené a mano tu carnet de afiliado y tu DNI.',
      blocks: [
        channels('emergencias', 'Ambulancias'),
        { type: 'notice', tone: 'warning', title: 'Guardias', text: 'Podés ir a la red de clínicas y sanatorios de la provincia, excepto la guardia del Sanatorio 9 de Julio.' },
        { type: 'cards', title: 'Más información', items: [{ title: 'Estoy de viaje', text: 'Emergencias fuera de Tucumán.', href: '/prestaciones/cobertura-nacional/universal-assistance' }, { title: 'Clínicas y sanatorios', href: '/prestaciones/clinicas-y-sanatorios' }] },
      ],
    },
    {
      title: 'Cobertura nacional', slug: 'cobertura-nacional', intro: 'Cobertura en todo el país para afiliados en viaje.',
      blocks: [{ type: 'journey', title: 'Antes de salir y en la ruta', items: [
        { title: 'Antes de viajar', text: 'Pedí el certificado de Reciprocidad en ASUNT con 48 horas de anticipación.' },
        { title: 'Prepará tu documentación', text: 'Llevá tu carnet de afiliado y tu DNI.' },
        { title: 'Si pasa algo en el camino', text: 'Llamá a Universal Assistance e identificate como afiliado de ASUNT. Te guían en cualquier ciudad del país.' },
        { title: 'Atención en otra universidad', text: 'Con el certificado accedés a obras sociales universitarias adheridas a COSUN.' },
      ] }, channels('viajeros', 'Guardá estos números')],
      children: [
        {
          title: 'Universal Assistance', slug: 'universal-assistance', intro: 'Emergencias y urgencias para afiliados en viaje dentro de Argentina.',
          blocks: [
            channels('viajeros', 'Central de asistencia'),
            { type: 'steps', title: 'Cómo usarla', items: [{ title: 'Llamá a la central', text: 'Ante cualquier inconveniente durante el viaje.' }, { title: 'Decí que sos de ASUNT', text: 'Con eso coordinan la prestación.' }, { title: 'Seguí las indicaciones', text: 'Te guía un profesional.' }] },
            { type: 'notice', tone: 'info', text: 'La asistencia médica, odontológica y en medicamentos tiene topes. Consultá los valores vigentes antes de viajar.' },
            { type: 'cta', title: 'Consultá tu cobertura', text: 'En el sitio de Universal Assistance, sección “Mi Cobertura”.', label: 'Ir al sitio', href: 'https://www.universal-assistance.com/ar' },
          ],
        },
        {
          title: 'Reciprocidad COSUN', slug: 'reciprocidad-cosun', intro: 'Atención en obras sociales de otras universidades nacionales.',
          blocks: [
            { type: 'steps', title: 'Cómo pedirla', items: [{ title: 'Acercate a ASUNT', text: 'Con al menos 48 horas de anticipación a tu viaje.' }, { title: 'Pedí el certificado de Reciprocidad', text: 'Es tu habilitación ante la otra obra social.' }, { title: 'Presentalo en destino', text: 'En la obra social universitaria de la provincia que visitás.' }] },
            { type: 'notice', tone: 'info', text: 'COSUN es el Consejo de Obras Sociales de Universidades Nacionales. El convenio está vigente para casos puntuales: consultá antes de viajar.' },
            { type: 'richText', title: '¿Venís de otra universidad?', html: '<p>Si tu obra social universitaria es de otra provincia, hacé la habilitación en Afiliaciones, en Casa Central.</p>' },
            channels('afiliaciones'),
          ],
        },
      ],
    },
  ],
};

const providers: PageSeed = {
  title: 'Prestadores', slug: 'prestadores', section: Section.Providers,
  intro: 'Validaciones, facturación y canales de consulta para prestadores.',
  children: [
    {
      title: 'Validaciones', slug: 'validaciones', intro: 'Autorizá prácticas ambulatorias en línea.',
      blocks: [
        { type: 'cta', title: 'Sistema de validación', text: 'Ingresá con tu usuario de prestador.', label: 'Ingresar', href: 'https://asunt.bymovi.com/login' },
        { type: 'notice', tone: 'info', title: 'Token de Seguridad', text: 'ASUNT anunció que desde el 1 de diciembre de 2026 es obligatorio en prácticas ambulatorias. No se pide a mayores de 70 años, en emergencias ni en internaciones.' },
      ],
    },
    {
      title: 'Afiliados activos', slug: 'afiliados-activos', intro: 'Comprobá si una persona tiene la cobertura vigente antes de atenderla.',
      blocks: [{ type: 'cta', title: 'Consulta de afiliado activo', text: 'Se abre el sistema de autogestión de ASUNT.', label: 'Consultar', href: 'http://autogestion.asunt.org.ar/sgapi/afiliadoactivo.html' }],
    },
    {
      title: 'Facturación', slug: 'facturacion', intro: 'Presentá del 1 al 10 de cada mes.',
      blocks: [
        { type: 'steps', title: 'Cómo presentar', items: [{ title: 'Completá la planilla', text: 'Descargala más abajo.' }, { title: 'Acercate del 1 al 10', text: 'Casa Central, San Martín 864, de lunes a viernes de 07:30 a 14:30.' }] },
        { type: 'documents', title: 'Planillas y formularios', category: 'prestadores' },
        channels('prestadores', 'Liquidaciones'),
      ],
    },
    {
      title: 'Tutoriales', slug: 'tutoriales', intro: 'Guías para usar la autorización en línea.',
      blocks: [
        { type: 'pending', channelGroup: 'soporte', note: 'ASUNT debe enviar los videos o PDF de los tutoriales para prestadores. La página anterior no tenía ninguno visible.' },
        { type: 'documents', title: 'Material disponible', category: 'autorizaciones' },
      ],
    },
    { title: 'Contacto', slug: 'contacto', intro: 'Canales para prestadores.', blocks: [channels('prestadores', 'Liquidaciones'), channels('general', 'Casa Central'), channels('soporte', 'Soporte técnico')] },
  ],
};

const institution: PageSeed = {
  title: 'Institucional', slug: 'institucional', section: Section.Institution,
  intro: 'Quiénes somos y cómo funciona la obra social de la comunidad universitaria.',
  children: [
    { title: 'Autoridades', slug: 'autoridades', intro: 'Quiénes conducen ASUNT.', blocks: [{ type: 'authorities' }] },
    {
      title: 'Acción social', slug: 'accion-social', intro: 'Desde 1960 cuidamos la salud de la comunidad universitaria.',
      blocks: [{ type: 'richText', html: '<p>ASUNT es la Acción Social de la Universidad Nacional de Tucumán. Presta servicios médico-asistenciales y sociales para proteger la salud de sus afiliados.</p><blockquote>Un organismo desconcentrado de la Universidad Nacional de Tucumán, con individualidad administrativa, económica y financiera, que contará con un patrimonio afectado al cumplimiento de sus fines.</blockquote><p>Así la define su Estatuto.</p>' }],
      children: [
        { title: 'Reglamento', slug: 'reglamento', intro: 'Normas de ingreso y de desafiliación.', blocks: [{ type: 'documents', category: 'reglamentos' }] },
        { title: 'Estatuto', slug: 'estatuto', intro: 'La norma que organiza ASUNT, aprobada por el Consejo Superior de la UNT.', blocks: [{ type: 'documents', category: 'estatuto' }] },
        {
          title: 'Historia', slug: 'historia', intro: 'Cómo nació la obra social de la comunidad universitaria.',
          blocks: [
            {
              type: 'timeline', items: [
                { year: 'Antes', title: 'Nace la idea', text: 'Al final del rectorado de Gerardo Peña Guzmán, una comisión empieza a estudiar cómo crear una obra social universitaria.' },
                { year: '1958', title: 'La Resolución 1097', text: 'Con el rector Eugenio Flavio Virla, el Consejo Superior crea la “Acción Social para el Personal de la UNT”, sobre el proyecto de Alberto Clerici Lobo y Roberto Cristiani.' },
                { year: '1959', title: 'Las reglas', text: 'Se ponen en marcha el Estatuto y la reglamentación, base de la nueva institución.' },
                { year: '1960', title: 'Abre sus puertas', text: 'El 25 de mayo se inaugura la Acción Social de la UNT. En su historia dejaron huella profesionales como los doctores Belfiore y Marchese.' },
              ],
            },
          ],
        },
      ],
    },
  ],
};

const news: PageSeed = {
  title: 'Noticias', slug: 'noticias', section: Section.News, intro: 'Novedades y comunicados de ASUNT.',
  blocks: [{ type: 'newsList', mode: 'latest' }],
  children: [
    { title: 'Novedades ASUNT', slug: 'novedades-asunt', intro: 'Lo más reciente, primero.', blocks: [{ type: 'newsList', mode: 'latest' }] },
    { title: 'Archivo', slug: 'archivo', intro: 'Todas las noticias desde 2016. Buscá por tema o por año.', blocks: [{ type: 'newsList', mode: 'archive' }] },
  ],
};

const contact: PageSeed = {
  title: 'Contacto', slug: 'contacto', section: Section.Contact, intro: 'Canales de atención de ASUNT.',
  children: [
    { title: 'Números de WhatsApp', slug: 'whatsapp', intro: 'Cada área atiende en su propio número.', blocks: [{ type: 'channels', group: 'whatsapp' }] },
    { title: 'Redes sociales', slug: 'redes-sociales', intro: 'Dónde encontrar a ASUNT en las redes.', blocks: [channels('redes', 'Dónde encontrarnos'), { type: 'pending', note: 'ASUNT debe confirmar las cuentas oficiales de Facebook, Instagram y YouTube.', channelGroup: '' }] },
    { title: 'Comunicate con nosotros', slug: 'comunicate-con-nosotros', intro: 'Contanos qué necesitás y te respondemos por correo.', blocks: [{ type: 'contactForm' }, { type: 'places', title: 'Atención en Casa Central', kind: PlaceKind.Office }] },
    { title: 'Mail de contacto de ASUNT', slug: 'mail', intro: 'Escribile directo al área que corresponde.', blocks: [{ type: 'channels', group: 'email' }] },
  ],
};

export const PAGES: PageSeed[] = [members, services, providers, institution, news, contact];
export const HOME: PageSeed = { title: 'Inicio', slug: 'inicio', section: Section.Home, nav: false, intro: 'La obra social de la comunidad de la Universidad Nacional de Tucumán.' };

/** Direcciones del sitio anterior que tienen equivalente en el nuevo. */
export const LEGACY_PATHS: Record<string, string> = {
  '/afiliacion': '/afiliados/afiliaciones', '/jubilados': '/afiliados/jubilados', '/autorizacion-afiliados': '/afiliados/autorizaciones',
  '/ordenes-y-recetarios': '/afiliados/autorizaciones/consultas-medicas', '/auditoria': '/afiliados/autorizaciones/practicas', '/cobertura-de-medicamentos': '/afiliados/autorizaciones/medicamentos',
  '/telemedicina': '/afiliados/telemedicina', '/reintegros': '/afiliados/afiliaciones', '/centros-medicos': '/prestaciones/centros-medicos',
  '/horarios-centro-medico-dr-esteban-marchese': '/prestaciones/centros-medicos', '/centro-medico-dr-esteban-marchese': '/prestaciones/centros-medicos',
  '/horarios-centro-medico-dr-carlos-alvarado': '/prestaciones/centros-medicos', '/el-centro-medico-dr-carlos-alvarado': '/prestaciones/centros-medicos',
  '/centro-medico-dr-alberto-sabin': '/prestaciones/centros-medicos', '/odontologia': '/prestaciones/centros-medicos', '/turnos-web-sede-chacabuco': '/prestaciones/centros-medicos',
  '/farmacia': '/prestaciones/farmacias', '/laboratorio': '/prestaciones/laboratorio', '/optica': '/prestaciones/optica', '/optica-2': '/prestaciones/optica', '/sepelio': '/prestaciones/sepelio',
  '/planes-de-cobertura-2': '/prestaciones/planes', '/programa-medico-obligatorio': '/prestaciones/planes', '/plan-asistencial-solidario': '/prestaciones/planes/pas', '/plan-joven': '/prestaciones/planes/joven',
  '/plan-de-discapacidad': '/prestaciones/planes/discapacidad', '/discapacidad': '/prestaciones/planes/discapacidad', '/formularios-plan-de-discapacidad': '/prestaciones/planes/discapacidad',
  '/normas-de-ingreso-de-afiliados-al-plan-de-discapacidad': '/prestaciones/planes/discapacidad', '/emergencias-y-urgencias': '/prestaciones/emergencias',
  '/cobertura-nacional': '/prestaciones/cobertura-nacional', '/cobertura-universal-assistance': '/prestaciones/cobertura-nacional/universal-assistance',
  '/para-prestadores': '/prestadores/tutoriales', '/historia': '/institucional/accion-social/historia', '/estatuto': '/institucional/accion-social/estatuto',
  '/reglamento': '/institucional/accion-social/reglamento', '/reglamntacion': '/institucional/accion-social/reglamento', '/autoridades': '/institucional/autoridades', '/mision-y-vision': '/institucional/accion-social',
  '/memoria-y-balance': '/institucional', '/novedades': '/noticias', '/novedades-asunt': '/noticias/novedades-asunt', '/archivo-de-noticias': '/noticias/archivo',
  '/contactar': '/contacto', '/telefonos-utiles': '/contacto', '/beneficios-asunt': '/beneficios', '/preguntas-frecuentes': '/afiliados',
};
