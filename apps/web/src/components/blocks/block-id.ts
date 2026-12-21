/** Ancla de un apartado: el título en minúsculas y su posición, para que no se repita. */
export const blockId = (title: string, index: number) => `${title.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}-${index + 1}`;
