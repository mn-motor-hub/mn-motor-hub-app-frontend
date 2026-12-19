import type { EstadoPrecio } from '@/types';

type BadgeVariant = 'success' | 'warning' | 'danger' | 'info' | 'neutral';

export const ESTADOS_PRECIO: readonly EstadoPrecio[] = [
  'al_dia',
  'no_cubre_ml',
  'no_cubre_k',
  'no_cubre_margen',
  'sin_costo',
  'sin_precio',
];

const VARIANTS: Record<EstadoPrecio, BadgeVariant> = {
  al_dia: 'success',
  no_cubre_ml: 'warning',
  no_cubre_k: 'warning',
  no_cubre_margen: 'danger',
  sin_costo: 'neutral',
  sin_precio: 'neutral',
};

const LABELS: Record<EstadoPrecio, string> = {
  al_dia: 'Al día',
  no_cubre_ml: 'No cubre ML',
  no_cubre_k: 'No cubre K',
  no_cubre_margen: 'No cubre la ganancia',
  sin_costo: 'Sin costo',
  sin_precio: 'Sin precio',
};

export function isEstadoPrecio(value: string | undefined): value is EstadoPrecio {
  return value !== undefined && (ESTADOS_PRECIO as readonly string[]).includes(value);
}

export function estadoPrecioVariant(estado: EstadoPrecio): BadgeVariant {
  return VARIANTS[estado];
}

/**
 * El porcentaje sale de `comisionMlPct`, que solo viene en la ficha. Donde no
 * se conoce (listado, filtro) el texto queda en "No cubre ML" — nunca se
 * inventa un número.
 */
export function estadoPrecioLabel(estado: EstadoPrecio, comisionMlPct?: number | null): string {
  if (estado === 'no_cubre_ml' && comisionMlPct != null) {
    return `No cubre el ${comisionMlPct}% ML`;
  }
  return LABELS[estado];
}
