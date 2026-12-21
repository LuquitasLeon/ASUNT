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

export enum ChannelType {
  WhatsApp = 'whatsapp',
  Phone = 'phone',
  Email = 'email',
  Web = 'web',
}
