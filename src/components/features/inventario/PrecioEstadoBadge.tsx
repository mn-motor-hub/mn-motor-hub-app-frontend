import { Badge } from '@mn/design-system/ui';
import { estadoPrecioLabel, estadoPrecioVariant } from '@/lib/utils/precio-estado';
import type { EstadoPrecio } from '@/types';

interface PrecioEstadoBadgeProps {
  estado: EstadoPrecio;
  /** Solo la ficha lo conoce; sin él el texto de "No cubre ML" no lleva porcentaje. */
  comisionMlPct?: number | null;
}

export function PrecioEstadoBadge({ estado, comisionMlPct }: PrecioEstadoBadgeProps) {
  return (
    <Badge variant={estadoPrecioVariant(estado)}>{estadoPrecioLabel(estado, comisionMlPct)}</Badge>
  );
}
