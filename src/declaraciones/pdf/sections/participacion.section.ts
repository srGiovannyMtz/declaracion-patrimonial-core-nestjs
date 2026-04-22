import { row, sectionHeader, ningunoText, seccionNoCompletada, questionnaireHeader, questionnaireFooter, questionnaireTable, catalogValue, catalogOtroRows, formatDate, sectorRows, RowOptions, itemCensurado } from '../helpers/row.helper';
import { formatMonto } from '../helpers/monto.helper';

export function renderParticipacion(data: any, color: string, opts: RowOptions): string {
  if (!data) return sectionHeader('Participación en Empresas', color) + seccionNoCompletada();

  let html = sectionHeader('Participación en Empresas', color);

  if (data.ninguno) {
    html += ningunoText();
    return html;
  }

  const items = data.participacion ?? [];
  if (items.length === 0) {
    html += ningunoText();
  } else {
    for (let i = 0; i < items.length; i++) {
      const p = items[i];
      let rows = questionnaireHeader(`Participación ${i + 1}`, p.nombreEmpresaSociedadAsociacion ?? '', color);
      if (opts?.transparency && p.tipoRelacion !== 'DECLARANTE') {
        rows += itemCensurado();
        rows += questionnaireFooter(color);
        html += questionnaireTable(rows);
        continue;
      }
      rows += row('RFC', p.rfc, opts);
      rows += row('Tipo de Operación', p.tipoOperacion, opts);
      rows += row('Tipo de Relación', p.tipoRelacion, opts);
      rows += catalogOtroRows(p.tipoParticipacion, 'Tipo de Participación', opts);
      rows += row('% de Participación', p.porcentajeParticipacion != null ? `${p.porcentajeParticipacion}%` : null, opts);
      rows += row('¿Recibe Remuneración?', p.recibeRemuneracion === true ? 'Sí' : p.recibeRemuneracion === false ? 'No' : 'Sin dato', opts);
      rows += row('Monto Mensual', formatMonto(p.montoMensual), opts);
      rows += sectorRows(p.sector, opts);
      if (p.ubicacion) {
        rows += row('País', p.ubicacion.pais, opts);
        rows += row('Entidad Federativa', catalogValue(p.ubicacion.entidadFederativa), opts);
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
