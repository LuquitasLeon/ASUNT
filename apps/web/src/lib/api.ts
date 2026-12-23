import 'server-only';
import type { AuthorityModel, ChannelModel, DocumentModel, NavNode, NewsModel, NewsSummary, PageView, Paginated, PlaceModel, PlanModel, SiteSettings, SlideModel } from '@asunt/contracts';

/** Lectura de la API desde el servidor. Se cachea y se renueva cuando alguien publica desde el panel. */
class SiteApi {
  private readonly base = `${process.env.API_URL ?? 'http://127.0.0.1:4000'}/api/site`;

  navigation = () => this.get<NavNode[]>('/navigation');
  places = () => this.get<PlaceModel[]>('/places');
  plans = () => this.get<PlanModel[]>('/plans');
  slides = () => this.get<SlideModel[]>('/slides');
  authorities = () => this.get<AuthorityModel[]>('/authorities');
  documents = () => this.get<DocumentModel[]>('/documents');
  channels = () => this.get<ChannelModel[]>('/channels');
  settings = () => this.get<SiteSettings>('/settings');
  newsYears = () => this.get<number[]>('/news-years');
  paths = () => this.get<{ path: string; updatedAt: string }[]>('/paths');
  news = (pageSize: number, page = 1) => this.get<Paginated<NewsSummary>>(`/news?pageSize=${pageSize}&page=${page}`);
  page = (path: string) => this.find<PageView>(`/page?path=${encodeURIComponent(path)}`);
  article = (slug: string) => this.find<NewsModel>(`/news/${encodeURIComponent(slug)}`);
  redirect = async (path: string) => (await this.get<{ to: string | null }>(`/redirect?path=${encodeURIComponent(path)}`)).to;

  private async get<T>(path: string): Promise<T> {
    const value = await this.find<T>(path);
    if (value === null) throw new Error(`La API no encontró ${path}`);
    return value;
  }

  private async find<T>(path: string): Promise<T | null> {
    const response = await fetch(this.base + path, { next: { revalidate: 300, tags: ['site'] } });
    if (response.status === 404) return null;
    if (!response.ok) throw new Error(`La API respondió ${response.status} en ${path}`);
    return (await response.json()) as T;
  }
}

export const siteApi = new SiteApi();
