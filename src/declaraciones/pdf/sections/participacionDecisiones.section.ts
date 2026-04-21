import { row, sectionHeader, ningunoText, seccionNoCompletada, questionnaireHeader, questionnaireFooter, questionnaireTable, catalogValue, catalogOtroRows, formatDate, RowOptions, itemCensurado } from '../helpers/row.helper';
import { formatMonto } from '../helpers/monto.helper';

export function renderParticipacionDecisiones(data: any, color: string, opts: RowOptions): string {
  if (!data) return sectionHeader('Participación en Toma de Decisiones', color) + seccionNoCompletada();

  let html = sectionHeader('Participación en Toma de Decisiones', color);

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
      const censurarInstitucion = opts?.transparency;
      const subtitulo = censurarInstitucion ? 'Institución' : p.nombreInstitucion ?? '';
      let rows = questionnaireHeader(`Participación ${i + 1}`, subtitulo, color);
      if (opts?.transparency && p.tipoRelacion !== 'DECLARANTE') {
        rows += itemCensurado();
        rows += questionnaireFooter(color);
        html += questionnaireTable(rows);
        continue;
      }
      rows += row('Tipo de Operación', p.tipoOperacion, opts);
      rows += row('Tipo de Relación', p.tipoRelacion, opts);
      rows += row('Nombre de la Institución', p.nombreInstitucion, censurarInstitucion ? { ...opts, censored: true } : opts);
      rows += catalogOtroRows(p.tipoInstitucion, 'Tipo de Institución', opts);
      rows += row('RFC', p.rfc, { ...opts, censored: true });
      rows += row('Puesto / Rol', p.puestoRol, opts);
      rows += row('Fecha Inicio Participación', formatDate(p.fechaInicioParticipacion), opts);
      rows += row('¿Recibe Remuneración?', p.recibeRemuneracion === true ? 'Sí' : p.recibeRemuneracion === false ? 'No' : 'Sin dato', opts);
      rows += row('Monto Mensual', formatMonto(p.montoMensual), opts);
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
