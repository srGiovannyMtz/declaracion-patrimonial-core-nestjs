/**
 * Formatea un monto con su moneda
 */
export function formatMonto(monto: { valor?: number; moneda?: string } | null | undefined): string {
  if (!monto || monto.valor == null) return 'Sin dato';
  const moneda = monto.moneda ?? 'MXN';
  const valor = monto.valor.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return `${moneda} $${valor}`;
}
