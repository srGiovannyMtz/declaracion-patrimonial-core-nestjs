import { row, sectionHeader, categoryTitle, ningunoText, seccionNoCompletada, questionnaireHeader, questionnaireFooter, questionnaireTable, catalogValue, formatDate, RowOptions } from '../helpers/row.helper';

export function renderCurricular(data: any, color: string, opts: RowOptions): string {
  if (!data) return sectionHeader('Datos Curriculares del Declarante', color) + seccionNoCompletada();

  let html = sectionHeader('Datos Curriculares del Declarante', color);
  html += categoryTitle('Escolaridad', color);

  const items = data.escolaridad ?? [];
  if (items.length === 0) {
    html += ningunoText();
  } else {
    for (const item of items) {
      let rows = questionnaireHeader('Nivel Educativo', catalogValue(item.nivel), color);
      rows += row('Institución Educativa', item.institucionEducativa?.nombre, opts);
      rows += row('Ubicación Institución', item.institucionEducativa?.ubicacion === 'MX' ? 'México' : item.institucionEducativa?.ubicacion === 'EX' ? 'Extranjero' : item.institucionEducativa?.ubicacion, opts);
      rows += row('Carrera / Área de Conocimiento', item.carreraAreaConocimiento, opts);
      rows += row('Estatus', item.estatus, opts);
      rows += row('Documento Obtenido', item.documentoObtenido, opts);
      rows += row('Fecha de Obtención', formatDate(item.fechaObtencion), opts);
      rows += questionnaireFooter(color);
      html += questionnaireTable(rows);
    }
  }

  if (data.aclaracionesObservaciones) {
    html += `<table class="table"><tbody>${row('Aclaraciones / Observaciones', data.aclaracionesObservaciones, { ...opts, censored: true })}</tbody></table>`;
  }

  return html;
}
