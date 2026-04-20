import { row, sectionHeader, ningunoText, seccionNoCompletada, seccionCensurada, catalogValue, formatDate, RowOptions } from '../helpers/row.helper';

export function renderDatosPareja(data: any, color: string, opts: RowOptions): string {
  if (opts?.transparency) {
    return sectionHeader('Datos de la Pareja', color) + seccionCensurada();
  }

  if (!data) return sectionHeader('Datos de la Pareja', color) + seccionNoCompletada();

  let html = sectionHeader('Datos de la Pareja', color);

  if (data.ninguno) {
    html += ningunoText();
    return html;
  }

  const nombreCompleto = [data.nombre, data.primerApellido, data.segundoApellido].filter(Boolean).join(' ');

  let rows = '';
  rows += row('Nombre Completo', nombreCompleto, opts);
  rows += row('Fecha Nacimiento', formatDate(data.fechaNacimiento), opts);
  rows += row('RFC', data.rfc, opts);
  rows += row('CURP', data.curp, opts);
  rows += row('Relación con Declarante', data.relacionConDeclarante, opts);
  rows += row('Ciudadano Extranjero', data.ciudadanoExtranjero === true ? 'Sí' : data.ciudadanoExtranjero === false ? 'No' : 'Sin dato', opts);
  rows += row('Es Dependiente Económico', data.esDependienteEconomico === true ? 'Sí' : data.esDependienteEconomico === false ? 'No' : 'Sin dato', opts);
  rows += row('Habita Domicilio del Declarante', data.habitaDomicilioDeclarante === true ? 'Sí' : data.habitaDomicilioDeclarante === false ? 'No' : 'Sin dato', opts);
  rows += row('Lugar Donde Reside', data.lugarDondeReside, opts);

  if (data.aclaracionesObservaciones) {
    rows += row('Aclaraciones / Observaciones', data.aclaracionesObservaciones, opts);
  }

  html += `<table class="table"><tbody>${rows}</tbody></table>`;
  return html;
}
