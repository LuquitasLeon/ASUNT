'use client';

import type { Paginated } from '@asunt/contracts';

export class ApiError extends Error {
  constructor(readonly status: number, readonly messages: string[]) {
    super(messages.join('. '));
  }
}

/** Acceso del panel a la API. La sesión viaja en una cookie que JavaScript no puede leer. */
class AdminClient {
  list = <T>(resource: string, params: { page?: number; pageSize?: number; q?: string } = {}) =>
    this.request<Paginated<T>>('GET', `admin/${resource}?${new URLSearchParams(Object.entries(params).filter(([, v]) => v).map(([k, v]) => [k, String(v)]))}`);
  get = <T>(resource: string, id: string) => this.request<T>('GET', `admin/${resource}/${id}`);
  create = <T>(resource: string, data: unknown) => this.request<T>('POST', `admin/${resource}`, data);
  update = <T>(resource: string, id: string, data: unknown) => this.request<T>('PUT', `admin/${resource}/${id}`, data);
  remove = (resource: string, id: string) => this.request<void>('DELETE', `admin/${resource}/${id}`);
  me = <T>() => this.request<T>('GET', 'auth/me');
  login = <T>(email: string, password: string) => this.request<T>('POST', 'auth/login', { email, password });
  logout = () => this.request<void>('POST', 'auth/logout');
  upload = <T>(file: File) => { const body = new FormData(); body.append('file', file); return this.request<T>('POST', 'admin/media', body); };

  private async request<T>(method: string, path: string, data?: unknown): Promise<T> {
    const isForm = data instanceof FormData;
    let response: Response;
    try {
      response = await fetch(`/api/${path}`, {
        method,
        headers: { 'x-asunt-csrf': '1', ...(data !== undefined && !isForm ? { 'content-type': 'application/json' } : {}) },
        body: data === undefined ? undefined : isForm ? data : JSON.stringify(data),
      });
    } catch {
      throw new ApiError(0, ['No hay conexión. Revisá internet y probá de nuevo']);
    }
    if (!response.ok) {
      const body = (await response.json().catch(() => ({}))) as { message?: string | string[] };
      if (response.status === 401 && !path.startsWith('auth/')) window.location.assign('/admin/ingresar');
      const fallback = response.status === 429 ? 'Demasiados intentos. Esperá un minuto' : response.status === 413 ? 'El archivo supera los 15 MB' : 'Algo salió mal. Probá de nuevo';
      throw new ApiError(response.status, response.status === 429 || response.status === 413 ? [fallback] : [body.message ?? fallback].flat());
    }
    return (response.status === 204 ? undefined : await response.json()) as T;
  }
}

export const adminClient = new AdminClient();
export const errorMessages = (error: unknown) => (error instanceof ApiError ? error.messages : ['Algo salió mal. Probá de nuevo']);
