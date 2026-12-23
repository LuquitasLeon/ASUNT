import type { Block } from './blocks.js';
import type { ChannelType, PlaceKind, PublishStatus, Role, Section, SlideColor, SlideKind, Tone } from './enums.js';
import type { WeeklyHours } from './opening-hours.js';

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface Entity {
  id: string;
}

export interface Publishable extends Entity {
  title: string;
  slug: string;
  status: PublishStatus;
  seoDescription: string | null;
}

export interface NavNode {
  title: string;
  path: string;
  section: Section;
  children: NavNode[];
}

export interface PageModel extends Publishable {
  path: string;
  parentId: string | null;
  section: Section;
  tone: Tone;
  intro: string | null;
  navOrder: number;
  showInNav: boolean;
  blocks: Block[];
}

export interface PageLink {
  title: string;
  path: string;
  intro: string | null;
}

export interface PageView extends PageModel {
  breadcrumbs: { title: string; path: string }[];
  children: PageLink[];
}

export interface NewsModel extends Publishable {
  excerpt: string | null;
  html: string;
  coverUrl: string | null;
  publishedAt: string;
}
export type NewsSummary = Omit<NewsModel, 'html'>;

export interface PractitionerModel extends Entity {
  placeId: string;
  name: string;
  specialty: string;
  hours: WeeklyHours;
}

export interface PlaceModel extends Publishable {
  kind: PlaceKind;
  address: string;
  summary: string | null;
  phone: string | null;
  whatsapp: string | null;
  mapUrl: string | null;
  hours: WeeklyHours;
  scheduleVerified: boolean;
  scheduleSources: { label: string; url: string }[];
  order: number;
  practitioners: PractitionerModel[];
}

export interface SlideModel extends Publishable {
  kind: SlideKind;
  color: SlideColor;
  text: string | null;
  ctaLabel: string;
  ctaHref: string;
  imageUrl: string | null;
  imageAlt: string | null;
  /** Frases cortas que aparecen en las tarjetas flotantes. */
  highlights: string[];
  order: number;
}

export interface PlanModel extends Publishable {
  audience: string;
  summary: string;
  href: string;
  features: { name: string; value: string }[];
  order: number;
}

export interface AuthorityModel extends Entity {
  name: string;
  position: string;
  order: number;
}

export interface DocumentModel extends Entity {
  title: string;
  category: string;
  url: string;
  order: number;
}

export interface ChannelModel extends Entity {
  label: string;
  group: string;
  type: ChannelType;
  value: string;
  note: string | null;
  order: number;
}

export interface MediaModel extends Entity {
  filename: string;
  url: string;
  mimeType: string;
  size: number;
}

export interface ContactMessageModel extends Entity {
  name: string;
  email: string;
  phone: string | null;
  subject: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export interface UserModel extends Entity {
  email: string;
  name: string;
  role: Role;
  active: boolean;
}

export interface SearchHit {
  title: string;
  path: string;
  excerpt: string | null;
  kind: 'specialty' | 'page' | 'news';
}

export type SiteSettings = Record<string, string>;
