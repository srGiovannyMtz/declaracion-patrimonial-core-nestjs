import { row, sectionHeader, ningunoText, seccionNoCompletada, questionnaireHeader, questionnaireFooter, questionnaireTable, catalogValue, formatDate, titularRows, isTitularDeclarante, itemCensurado, RowOptions } from '../helpers/row.helper';
import { formatMonto } from '../helpers/monto.helper';

export function renderAdeudos(data: any, color: string, opts: RowOptions): string {
  if (!data) return sectionHeader('Adeudos y Pasivos', color) + seccionNoCompletada();

  let html = sectionHeader('Adeudos y Pasivos', color);

  if (data.ninguno) {
    html += ningunoText();
    return html;
  }

  const items = data.adeudo ?? [];
  if (items.length === 0) {
    html += ningunoText();
  } else {
    for (let i = 0; i < items.length; i++) {
      const a = items[i];
      let rows = questionnaireHeader(`Adeudo ${i + 1}`, catalogValue(a.tipoAdeudo), color);

      if (opts?.transparency && !isTitularDeclarante(a.titular)) {
        rows += itemCensurado();
      } else {
        rows += row('Tipo de Operación', a.tipoOperacion, opts);
        rows += titularRows(a.titular, opts);
        rows += row('Número de Cuenta / Contrato', a.numeroCuentaContrato, { ...opts, censored: true });
        rows += row('Fecha de Adquisición', formatDate(a.fechaAdquisicion), opts);
        rows += row('Monto Original', formatMonto(a.montoOriginal), opts);

        // Saldo insoluto según tipo de declaración
        const tipo = opts.tipoDeclaracion ?? '';
        if (tipo === 'INICIAL') {
          rows += row('Saldo Insoluto (Situación Actual)', formatMonto(a.saldoInsolutoSituacionActual), { ...opts, censored: true });
        } else if (tipo === 'MODIFICACION') {
          rows += row('Saldo Insoluto (Diciembre Año Anterior)', formatMonto(a.saldoInsolutoDiciembreAnterior), { ...opts, censored: true });
        } else if (tipo === 'CONCLUSION') {
          rows += row('Saldo Insoluto (Fecha de Conclusión)', formatMonto(a.saldoInsolutoFechaConclusion), { ...opts, censored: true });
        } 

        if (a.otorganteCredito) {
          const censurarOtorgante = opts?.transparency && a.otorganteCredito.tipoPersona === 'FISICA';
          rows += row('Otorgante - Tipo persona', a.otorganteCredito.tipoPersona, opts);
          rows += row('Otorgante - Nombre / Institución', a.otorganteCredito.nombreInstitucion, censurarOtorgante ? { ...opts, censored: true } : opts);
          rows += row('Otorgante - RFC', a.otorganteCredito.rfc, { ...opts, censored: true });
        }
        if (a.localizacionAdeudo) {
          rows += row('País del Adeudo', a.localizacionAdeudo.pais, opts);
        }

        // Terceros: si hay copropiedad con terceros (CTER) y el tercero es persona física → censurar nombre/RFC
        const hasCopropiedad = opts?.transparency
          && (a.titular ?? []).some((t: any) => (typeof t === 'string' ? t : t?.clave) === 'CTER');
        const terceros: any[] = a.tercero ?? [];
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
