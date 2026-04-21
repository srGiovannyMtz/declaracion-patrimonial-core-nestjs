import { row, sectionHeader, ningunoText, seccionNoCompletada, questionnaireHeader, questionnaireFooter, questionnaireTable, catalogValue, titularRows, isTitularDeclarante, itemCensurado, RowOptions } from '../helpers/row.helper';
import { formatMonto } from '../helpers/monto.helper';

export function renderInversiones(data: any, color: string, opts: RowOptions): string {
  if (!data) return sectionHeader('Inversiones, Cuentas Bancarias y Valores', color) + seccionNoCompletada();

  let html = sectionHeader('Inversiones, Cuentas Bancarias y Valores', color);

  if (data.ninguno) {
    html += ningunoText();
    return html;
  }

  const items = data.inversion ?? [];
  if (items.length === 0) {
    html += ningunoText();
  } else {
    for (let i = 0; i < items.length; i++) {
      const inv = items[i];
      let rows = questionnaireHeader(`Inversión ${i + 1}`, catalogValue(inv.tipoInversion), color);

      if (opts?.transparency && !isTitularDeclarante(inv.titular)) {
        rows += itemCensurado();
      } else {
        rows += row('Tipo de Operación', inv.tipoOperacion, opts);
        rows += row('SubTipo de Inversión', catalogValue(inv.subTipoInversion), opts);
        rows += titularRows(inv.titular, opts);
        rows += row('Número de Cuenta / Contrato', inv.numeroCuentaContrato, { ...opts, censored: true });
        if (inv.localizacionInversion) {
          rows += row('País', inv.localizacionInversion.pais, opts);
          rows += row('Institución / Razón Social', inv.localizacionInversion.institucionRazonSocial, opts);
          rows += row('RFC Institución', inv.localizacionInversion.rfc, opts);
        }

        // Saldo según tipo de declaración
        const tipo = opts.tipoDeclaracion ?? '';
        if (tipo === 'INICIAL') {
          rows += row('Saldo (Situación Actual)', formatMonto(inv.saldoSituacionActual), { ...opts, censored: true });
        } else if (tipo === 'MODIFICACION') {
          rows += row('Saldo (Diciembre Año Anterior)', formatMonto(inv.saldoDiciembreAnterior), { ...opts, censored: true });
        } else if (tipo === 'CONCLUSION') {
          rows += row('Saldo (Fecha de Conclusión)', formatMonto(inv.saldoFechaConclusion), { ...opts, censored: true });
        } else {
          rows += row('Saldo', formatMonto(inv.saldoSituacionActual ?? inv.saldoDiciembreAnterior ?? inv.saldoFechaConclusion), { ...opts, censored: true });
        }

        // Terceros: si hay copropiedad con terceros (CTER) y el tercero es persona física → censurar nombre/RFC
        const hasCopropiedad = opts?.transparency
          && (inv.titular ?? []).some((t: any) => (typeof t === 'string' ? t : t?.clave) === 'CTER');
        const terceros: any[] = inv.tercero ?? [];
        for (let j = 0; j < terceros.length; j++) {
          const t = terceros[j];
          const lbl = terceros.length > 1 ? `Tercero ${j + 1}` : 'Tercero';
          const censurarTercero = hasCopropiedad && t.tipoPersona === 'FISICA';
          rows += row(`${lbl} - Tipo persona`, t.tipoPersona, opts);
          rows += row(`${lbl} - Nombre / Razón social`, t.nombreRazonSocial, censurarTercero ? { ...opts, censored: true } : opts);
          rows += row(`${lbl} - RFC`, t.rfc, { ...opts, censored: true });
        }
      }

      rows += questionnaireFooter(color);
      html += questionnaireTable(rows);
    }
  }

  if (data.aclaracionesObservaciones) {
    html += `<table class="table"><tbody>${row('Aclaraciones / Observaciones', data.aclaracionesObservaciones, { ...opts, censored: true })}</tbody></table>`;
  }

  return html;
}
