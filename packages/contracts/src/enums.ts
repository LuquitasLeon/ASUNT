export enum Role {
  Admin = 'admin',
  Editor = 'editor',
}

export enum PublishStatus {
  Draft = 'draft',
  Published = 'published',
}

/** Área del sitio. Define a qué sección del menú pertenece cada página. */
export enum Section {
  Home = 'home',
  Members = 'afiliados',
  Services = 'prestaciones',
  Providers = 'prestadores',
  Institution = 'institucional',
  News = 'noticias',
  Contact = 'contacto',
}

/** Las páginas sobrias aparecen sin animación de entrada. */
export enum Tone {
  Standard = 'standard',
  Sober = 'sober',
}

export enum PlaceKind {
  MedicalCenter = 'medical-center',
  Pharmacy = 'pharmacy',
  Optical = 'optical',
  Laboratory = 'laboratory',
  Office = 'office',
}

/** Cómo se arma cada diapositiva de la portada del inicio. */
export enum SlideKind {
  /** Foto en el arco y datos destacados. */
  Photo = 'photo',
  /** Teléfono con la credencial y los botones de la app. */
  App = 'app',
  /** Datos en vivo: especialidades de hoy y lugares abiertos. */
  Live = 'live',
  /** Toma sola la última noticia publicada. */
  News = 'news',
  /** Folletos de la página de beneficios en abanico. */
  Benefits = 'benefits',
}

/** Colores profundos disponibles para una diapositiva. */
export enum SlideColor {
  Azul = 'azul',
  Petroleo = 'petroleo',
  Verde = 'verde',
  Borravino = 'borravino',
  Terracota = 'terracota',
}

export enum ChannelType {
  WhatsApp = 'whatsapp',
  Phone = 'phone',
  Email = 'email',
  Web = 'web',
}
