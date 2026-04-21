import { row, sectionHeader, ningunoText, seccionNoCompletada, questionnaireHeader, questionnaireFooter, questionnaireTable, catalogValue, catalogOtroRows, RowOptions } from '../helpers/row.helper';
import { formatMonto } from '../helpers/monto.helper';

export function renderApoyos(data: any, color: string, opts: RowOptions): string {
  if (!data) return sectionHeader('Apoyos o Subsidios', color) + seccionNoCompletada();

  let html = sectionHeader('Apoyos o Subsidios', color);

  if (data.ninguno) {
    html += ningunoText();
    return html;
  }

  const items = data.apoyo ?? [];
  if (items.length === 0) {
    html += ningunoText();
  } else {
    for (let i = 0; i < items.length; i++) {
      const a = items[i];
      let rows = questionnaireHeader(`Apoyo ${i + 1}`, a.nombrePrograma ?? '', color);
      rows += row('Tipo de Operación', a.tipoOperacion, opts);
      const censurarBeneficiario = opts?.transparency
        && a.beneficiarioPrograma?.clave !== 'DC'
        && a.beneficiarioPrograma?.clave !== 'OTRO';
      const benOpts = censurarBeneficiario ? { ...opts, censored: true } : opts;
      rows += catalogOtroRows(a.beneficiarioPrograma, 'Beneficiario del Programa', benOpts);
      rows += row('Nombre del Programa', a.nombrePrograma, opts);
      rows += row('Institución Otorgante', a.institucionOtorgante, opts);
      rows += row('Nivel / Orden de Gobierno', a.nivelOrdenGobierno, opts);
      rows += catalogOtroRows(a.tipoApoyo, 'Tipo de Apoyo', opts);
      rows += row('Forma de Recepción', a.formaRecepcion, opts);
      rows += row('Monto de Apoyo Mensual', formatMonto(a.montoApoyoMensual), opts);
      if (a.especifiqueApoyo) {
        rows += row('Especifique', a.especifiqueApoyo, opts);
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
