import { row, sectionHeader, ningunoText, seccionNoCompletada, questionnaireHeader, questionnaireFooter, questionnaireTable, catalogValue, RowOptions, itemCensurado } from '../helpers/row.helper';
import { formatMonto } from '../helpers/monto.helper';

export function renderClientes(data: any, color: string, opts: RowOptions): string {
  if (!data) return sectionHeader('Clientes Principales', color) + seccionNoCompletada();

  let html = sectionHeader('Clientes Principales', color);

  if (data.ninguno) {
    html += ningunoText();
    return html;
  }

  const items = data.cliente ?? [];
  if (items.length === 0) {
    html += ningunoText();
  } else {
    for (let i = 0; i < items.length; i++) {
      const c = items[i];
      const censurarCliente = opts?.transparency && c.clientePrincipal?.tipoPersona === 'FISICA';
      const subtitulo = censurarCliente ? 'Persona Física' : c.clientePrincipal?.nombreRazonSocial ?? '';
      let rows = questionnaireHeader(`Cliente ${i + 1}`, subtitulo, color);
      if (opts?.transparency && c.tipoRelacion !== 'DECLARANTE') {
        rows += itemCensurado();
        rows += questionnaireFooter(color);
        html += questionnaireTable(rows);
        continue;
      }
      rows += row('Tipo de Operación', c.tipoOperacion, opts);
      rows += row('Tipo de Relación', c.tipoRelacion, opts);
      rows += row('¿Realiza Actividad Lucrativa?', c.realizaActividadLucrativa === true ? 'Sí' : 'No', opts);
      if (c.empresa) {
        rows += row('Empresa / Servicio', c.empresa.nombreEmpresaServicio, opts);
        rows += row('RFC Empresa', c.empresa.rfc, opts);
      }
      if (c.clientePrincipal) {
        rows += row('Tipo Persona Cliente', c.clientePrincipal.tipoPersona, opts);
        rows += row('Nombre / Razón Social Cliente', c.clientePrincipal.nombreRazonSocial, censurarCliente ? { ...opts, censored: true } : opts);
        rows += row('RFC Cliente', c.clientePrincipal.rfc, { ...opts, censored: true });
      }
      rows += row('Sector', catalogValue(c.sector), opts);
      rows += row('Monto Aproximado Ganancia', formatMonto(c.montoAproximadoGanancia), opts);
      if (c.ubicacion) {
        rows += row('País', c.ubicacion.pais, opts);
        rows += row('Entidad Federativa', catalogValue(c.ubicacion.entidadFederativa), opts);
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
