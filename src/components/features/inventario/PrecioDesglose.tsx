import { formatCurrencyUsd } from '@/lib/utils/format';
import type { PrecioDesglose as Desglose, PrecioSugerido } from '@/types';
import { PrecioEstadoBadge } from './PrecioEstadoBadge';
import styles from './PrecioDesglose.module.css';

interface PrecioDesgloseProps {
  /** null cuando el endpoint falló: la ficha sigue, esta sección avisa. */
  precio: PrecioSugerido | null;
}

interface Row {
  key: string;
  label: string;
  detail?: string;
  amount: number;
}

/**
 * Lo único que calcula la UI es el acumulado por fila. Se suma en centavos
 * enteros: sumar flotantes en USD arrastra 0.1 + 0.2 hasta el render.
 */
function buildRows(d: Desglose, p: PrecioSugerido): Row[] {
  return [
    { key: 'costo', label: 'Costo de compra', amount: d.costo },
    { key: 'ganancia', label: 'Ganancia MN', detail: `${p.margenAplicado}%`, amount: d.ganancia },
    { key: 'k', label: 'K', detail: `factor ${p.kAplicado}`, amount: d.ajusteK },
    {
      key: 'ml',
      label: 'Mercado Libre',
      detail: `${p.comisionMlPct}%`,
      amount: d.comisionMl,
    },
    { key: 'redondeo', label: 'Redondeo', amount: d.redondeo },
  ];
}

export function PrecioDesglose({ precio }: PrecioDesgloseProps) {
  if (!precio) {
    return (
      <p className={styles.notice} role="status">
        No se pudo cargar el desglose del precio. El resto de la ficha no se ve afectado.
      </p>
    );
  }

  const { desglose, precioSugeridoUsd } = precio;

  if (precio.estadoPrecio === 'sin_costo' || !desglose || precioSugeridoUsd == null) {
    return (
      <div className={styles.root}>
        <div className={styles.status}>
          <PrecioEstadoBadge estado={precio.estadoPrecio} comisionMlPct={precio.comisionMlPct} />
        </div>
        <p className={styles.notice}>
          Este repuesto no tiene costo: falta un proveedor activo con precio de compra mayor a cero.
          Sin costo no se puede calcular cómo se compone el precio.
        </p>
      </div>
    );
  }

  const rows = buildRows(desglose, precio);
  // Acumulado en centavos enteros, sin variable externa mutada durante el render.
  const withAccumulated = rows.reduce<Array<Row & { accumulated: number }>>((acc, row) => {
    const previousCents = acc.length > 0 ? Math.round(acc[acc.length - 1].accumulated * 100) : 0;
    const accumulatedCents = previousCents + Math.round(row.amount * 100);
    acc.push({ ...row, accumulated: accumulatedCents / 100 });
    return acc;
  }, []);

  const precioActual = precio.precioActual != null ? Number(precio.precioActual) : null;
  const faltante = precio.faltanteUsd ?? 0;

  return (
    <div className={styles.root}>
      <dl className={styles.summary}>
        <div className={styles.summaryItem}>
          <dt className={styles.summaryLabel}>Precio actual</dt>
          <dd className={styles.summaryValue}>
            {precioActual != null ? formatCurrencyUsd(precioActual) : 'Sin precio'}
          </dd>
        </div>
        <div className={styles.summaryItem}>
          <dt className={styles.summaryLabel}>Estado</dt>
          <dd className={styles.summaryValue}>
            <PrecioEstadoBadge estado={precio.estadoPrecio} comisionMlPct={precio.comisionMlPct} />
          </dd>
        </div>
        {precio.estadoPrecio !== 'al_dia' && faltante > 0 ? (
          <div className={styles.summaryItem}>
            <dt className={styles.summaryLabel}>Faltante</dt>
            <dd className={styles.summaryValue}>{formatCurrencyUsd(faltante)}</dd>
          </div>
        ) : null}
      </dl>

      <ol className={styles.rows}>
        <li className={styles.rowsHeader} aria-hidden="true">
          <span>Concepto</span>
          <span className={styles.amounts}>
            <span>Monto</span>
            <span>Acumulado</span>
          </span>
        </li>
        {withAccumulated.map((row) => (
          <li key={row.key} className={styles.row}>
            <span className={styles.concept}>
              {row.label}
              {row.detail ? <span className={styles.detail}> ({row.detail})</span> : null}
            </span>
            <span className={styles.amounts}>
              <span className={styles.amount}>{formatCurrencyUsd(row.amount)}</span>
              <span className={styles.accumulated}>{formatCurrencyUsd(row.accumulated)}</span>
            </span>
          </li>
        ))}
        <li className={`${styles.row} ${styles.total}`}>
          <span className={styles.concept}>Precio sugerido</span>
          <span className={styles.amounts}>
            <span className={styles.amount}>{formatCurrencyUsd(precioSugeridoUsd)}</span>
            <span className={styles.accumulated}>{formatCurrencyUsd(precioSugeridoUsd)}</span>
          </span>
        </li>
      </ol>
    </div>
  );
}
