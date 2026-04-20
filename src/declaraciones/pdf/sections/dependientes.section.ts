import { row, sectionHeader, categoryTitle, ningunoText, seccionNoCompletada, seccionCensurada, questionnaireHeader, questionnaireFooter, questionnaireTable, catalogValue, formatDate, RowOptions } from '../helpers/row.helper';

export function renderDependientes(data: any, color: string, opts: RowOptions): string {

    if (opts?.transparency) {
      return sectionHeader('Dependientes Económicos', color) + seccionCensurada();
    }
  
  if (!data) return sectionHeader('Dependientes Económicos', color) + seccionNoCompletada();

  let html = sectionHeader('Dependientes Económicos', color);

  if (data.ninguno) {
    html += ningunoText();
    return html;
  }

  const items = data.dependienteEconomico ?? [];
  if (items.length === 0) {
    html += ningunoText();
  } else {
    for (let i = 0; i < items.length; i++) {
      const dep = items[i];
      const nombreCompleto = [dep.nombre, dep.primerApellido, dep.segundoApellido].filter(Boolean).join(' ');
      let rows = questionnaireHeader(`Dependiente ${i + 1}`, nombreCompleto, color);
      rows += row('Parentesco / Relación', catalogValue(dep.parentescoRelacion), opts);
      rows += row('Fecha de Nacimiento', formatDate(dep.fechaNacimiento), opts);
      rows += row('RFC', dep.rfc, opts);
      rows += row('CURP', dep.curp, opts);
      rows += row('Extranjero', dep.extranjero === true ? 'Sí' : dep.extranjero === false ? 'No' : 'Sin dato', opts);
      rows += row('Habita Domicilio Declarante', dep.habitaDomicilioDeclarante === true ? 'Sí' : dep.habitaDomicilioDeclarante === false ? 'No' : 'Sin dato', opts);
      rows += row('Lugar Donde Reside', dep.lugarDondeReside, opts);
      rows += questionnaireFooter(color);
      html += questionnaireTable(rows);
    }
  }

  if (data.aclaracionesObservaciones) {
    html += `<table class="table"><tbody>${row('Aclaraciones / Observaciones', data.aclaracionesObservaciones, opts)}</tbody></table>`;
  }

  return html;
}
