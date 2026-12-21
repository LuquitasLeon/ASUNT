import { OpeningHours } from './opening-hours.js';

export type FieldType =
  | 'text' | 'textarea' | 'html' | 'number' | 'boolean' | 'select' | 'url' | 'email' | 'password'
  | 'datetime' | 'image' | 'file' | 'lines' | 'list' | 'hours' | 'blocks' | 'relation';

/**
 * Descripción declarativa de un campo. La misma definición arma el formulario
 * del panel y valida el dato en la API.
 */
export interface FieldDef {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  help?: string;
  max?: number;
  options?: { value: string; label: string }[];
  /** Subcampos de un campo `list`. */
  fields?: FieldDef[];
  /** Recurso al que apunta un campo `relation`. */
  resource?: string;
}

const URL_OK = /^(https?:\/\/|\/(?!\/)|mailto:|tel:|#)/i;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export class FieldValidator {
  static validate(fields: FieldDef[], data: Record<string, unknown>, path = ''): string[] {
    return fields.flatMap((field) => FieldValidator.validateField(field, data[field.name], path));
  }

  private static validateField(field: FieldDef, value: unknown, path: string): string[] {
    const label = path ? `${path} › ${field.label}` : field.label;
    if (value === undefined || value === null || value === '') return field.required ? [`${label} es obligatorio`] : [];
    switch (field.type) {
      case 'number':
        return typeof value === 'number' && Number.isInteger(value) && Math.abs(value) < 1e6 ? [] : [`${label} debe ser un número entero`];
      case 'boolean':
        return typeof value === 'boolean' ? [] : [`${label} debe ser sí o no`];
      case 'select':
        return field.options?.some((o) => o.value === value) ? [] : [`${label} tiene una opción inválida`];
      case 'relation':
        return typeof value === 'string' && UUID.test(value) ? [] : [`${label} es inválido`];
      case 'datetime':
        return (typeof value === 'string' || value instanceof Date) && !Number.isNaN(new Date(value).getTime()) ? [] : [`${label} no es una fecha válida`];
      case 'hours':
        return OpeningHours.validate(value).map((e) => `${label}: ${e}`);
      case 'lines':
        return Array.isArray(value) && value.every((v) => typeof v === 'string') ? [] : [`${label} debe ser una lista de textos`];
      case 'list':
        if (!Array.isArray(value)) return [`${label} debe ser una lista`];
        return value.flatMap((item, i) =>
          typeof item === 'object' && item !== null
            ? FieldValidator.validate(field.fields ?? [], item as Record<string, unknown>, `${label} ${i + 1}`)
            : [`${label} ${i + 1} es inválido`],
        );
      case 'blocks':
        return [];
      default: {
        if (typeof value !== 'string') return [`${label} debe ser un texto`];
        const max = field.max ?? (field.type === 'html' ? 200_000 : field.type === 'textarea' ? 5_000 : 500);
        if (value.length > max) return [`${label} supera los ${max} caracteres`];
        if (['url', 'image', 'file'].includes(field.type) && !URL_OK.test(value)) return [`${label} no es un enlace válido`];
        if (field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return [`${label} no es un correo válido`];
        return [];
      }
    }
  }
}
