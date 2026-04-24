import { row, sectionHeader, ningunoText, seccionNoCompletada, questionnaireHeader, questionnaireFooter, questionnaireTable, catalogValue, formatDate, sectorRows, RowOptions, itemCensurado } from '../helpers/row.helper';
import { formatMonto } from '../helpers/monto.helper';

export function renderRepresentaciones(data: any, color: string, opts: RowOptions): string {
  if (!data) return sectionHeader('Representaciones', color) + seccionNoCompletada();

  let html = sectionHeader('Representaciones', color);

  if (data.ninguno) {
    html += ningunoText();
    return html;
  }

  const items = data.representacion ?? [];
  if (items.length === 0) {
    html += ningunoText();
  } else {
    for (let i = 0; i < items.length; i++) {
      const r = items[i];
      const censurarPersona = opts?.transparency && r.tipoPersona === 'FISICA';
      const subtitulo = censurarPersona ? 'Persona Física' : r.nombreRazonSocial ?? '';
      let rows = questionnaireHeader(`Representación ${i + 1}`, subtitulo, color);
      if (opts?.transparency && r.tipoRelacion !== 'DECLARANTE') {
        rows += itemCensurado();
        rows += questionnaireFooter(color);
        html += questionnaireTable(rows);
        continue;
      }
      rows += row('Tipo de Operación', r.tipoOperacion, opts);
      rows += row('Tipo de Relación', r.tipoRelacion, opts);
      rows += row('Tipo de Representación', r.tipoRepresentacion, opts);
      rows += row('Fecha Inicio Representación', formatDate(r.fechaInicioRepresentacion), opts);
      rows += row('Tipo de Persona', r.tipoPersona, opts);
      rows += row('Nombre / Razón Social', r.nombreRazonSocial, censurarPersona ? { ...opts, censored: true } : opts);
      rows += row('RFC', r.rfc, { ...opts, censored: true });
      rows += row('¿Recibe Remuneración?', r.recibeRemuneracion === true ? 'Sí' : r.recibeRemuneracion === false ? 'No' : 'Sin dato', opts);
      rows += row('Monto Mensual Neto de su representacion', formatMonto(r.montoMensual), opts);
      rows += sectorRows(r.sector, opts);
      if (r.ubicacion) {
        rows += row('País', r.ubicacion.pais, opts);
        rows += row('Entidad Federativa', catalogValue(r.ubicacion.entidadFederativa), opts);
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
