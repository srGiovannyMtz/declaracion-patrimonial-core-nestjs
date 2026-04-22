import { row, sectionHeader, categoryTitle, ningunoText, seccionNoCompletada, questionnaireHeader, questionnaireFooter, questionnaireTable, catalogValue, formatDate, sectorRows, RowOptions } from '../helpers/row.helper';

export function renderExperienciaLaboral(data: any, color: string, opts: RowOptions): string {
  if (!data) return sectionHeader('Experiencia Laboral', color) + seccionNoCompletada();

  let html = sectionHeader('Experiencia Laboral', color);

  if (data.ninguno) {
    html += ningunoText();
    return html;
  }

  const items = data.experiencia ?? [];
  if (items.length === 0) {
    html += ningunoText();
  } else {
    for (const item of items) {
      if (item.experienciaPublica) {
        const ep = item.experienciaPublica;
        html += categoryTitle('Experiencia - Sector Público', color);
        let rows = questionnaireHeader('Ámbito / Sector', catalogValue(ep.ambitoSector), color);
        rows += row('Tipo de Operación', ep.tipoOperacion, opts);
        rows += row('Nivel / Orden de Gobierno', ep.nivelOrdenGobierno, opts);
        rows += row('Ámbito Público', ep.ambitoPublico, opts);
        rows += row('Nombre del Ente Público', ep.nombreEntePublico, opts);
        rows += row('Área de Adscripción', ep.areaAdscripcion, opts);
        rows += row('Empleo, Cargo ó Comisión', ep.empleoCargoComision, opts);
        rows += row('Función Principal', ep.funcionPrincipal, opts);
        rows += row('Fecha de Ingreso', formatDate(ep.fechaIngreso), opts);
        rows += row('Fecha de Egreso', formatDate(ep.fechaEgreso), opts);
        rows += row('Ubicación', ep.ubicacion === 'MX' ? 'México' : 'Extranjero', opts);
        rows += questionnaireFooter(color);
        html += questionnaireTable(rows);
      }
      if (item.experienciaPrivada) {
        const epv = item.experienciaPrivada;
        html += categoryTitle('Experiencia - Sector Privado', color);
        let rows = questionnaireHeader('Ámbito / Sector', catalogValue(epv.ambitoSector), color);
        rows += row('Tipo de Operación', epv.tipoOperacion, opts);
        rows += row('Nombre de Empresa / Sociedad', epv.nombreEmpresaSociedadAsociacion, opts);
        rows += row('RFC', epv.rfc, { ...opts, censored: true });
        rows += row('Área', epv.area, opts);
        rows += row('Puesto', epv.puesto, opts);
        rows += sectorRows(epv.sector, opts);
        rows += row('Fecha de Ingreso', formatDate(epv.fechaIngreso), opts);
        rows += row('Fecha de Egreso', formatDate(epv.fechaEgreso), opts);
        rows += row('Ubicación', epv.ubicacion === 'MX' ? 'México' : 'Extranjero', opts);
        rows += questionnaireFooter(color);
        html += questionnaireTable(rows);
      }
    }
  }

  if (data.aclaracionesObservaciones) {
    html += `<table class="table"><tbody>${row('Aclaraciones / Observaciones', data.aclaracionesObservaciones, { ...opts, censored: true })}</tbody></table>`;
  }

  return html;
}
