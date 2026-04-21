import { row, sectionHeader, ningunoText, seccionNoCompletada, questionnaireHeader, questionnaireFooter, questionnaireTable, catalogValue, sectorRows, RowOptions, itemCensurado } from '../helpers/row.helper';

export function renderFideicomisos(data: any, color: string, opts: RowOptions): string {
  if (!data) return sectionHeader('Fideicomisos', color) + seccionNoCompletada();

  let html = sectionHeader('Fideicomisos', color);

  if (data.ninguno) {
    html += ningunoText();
    return html;
  }

  const items = data.fideicomiso ?? [];
  if (items.length === 0) {
    html += ningunoText();
  } else {
    for (let i = 0; i < items.length; i++) {
      const f = items[i];
      let rows = questionnaireHeader(`Fideicomiso ${i + 1}`, f.tipoFideicomiso ?? '', color);
      if (opts?.transparency && f.tipoRelacion !== 'DECLARANTE') {
        rows += itemCensurado();
        rows += questionnaireFooter(color);
        html += questionnaireTable(rows);
        continue;
      }
      rows += row('Tipo de Operación', f.tipoOperacion, opts);
      rows += row('Participación en fideicomisos', f.tipoRelacion, opts);
      rows += row('Tipo de Fideicomiso', f.tipoFideicomiso, opts);
      rows += row('Tipo de Participación', f.tipoParticipacion, opts);
      rows += row('RFC del Fideicomiso', f.rfcFideicomiso, opts);
      if (f.fideicomitente) {
        const censurarFideicomitente = opts?.transparency && f.fideicomitente.tipoPersona === 'FISICA';
        rows += row('Fideicomitente - Tipo Persona', f.fideicomitente.tipoPersona, opts);
        rows += row('Fideicomitente - Nombre', f.fideicomitente.nombreRazonSocial, censurarFideicomitente ? { ...opts, censored: true } : opts);
        rows += row('Fideicomitente - RFC', f.fideicomitente.rfc, { ...opts, censored: true });
      }
      if (f.fiduciario) {
        rows += row('Fiduciario - Nombre', f.fiduciario.nombreRazonSocial, opts);
        rows += row('Fiduciario - RFC', f.fiduciario.rfc, opts);
      }
      if (f.fideicomisario) {
        const censurarFideicomisario = opts?.transparency && f.fideicomisario.tipoPersona === 'FISICA';
        rows += row('Fideicomisario - Tipo Persona', f.fideicomisario.tipoPersona, opts);
        rows += row('Fideicomisario - Nombre', f.fideicomisario.nombreRazonSocial, censurarFideicomisario ? { ...opts, censored: true } : opts);
        rows += row('Fideicomisario - RFC', f.fideicomisario.rfc, { ...opts, censored: true });
      }
      rows += sectorRows(f.sector, opts);
      rows += row('Extranjero', f.extranjero === 'EX' ? 'Sí' : 'No', opts);
      rows += questionnaireFooter(color);
      html += questionnaireTable(rows);
    }
  }

  if (data.aclaracionesObservaciones) {
    html += `<table class="table"><tbody>${row('Aclaraciones / Observaciones', data.aclaracionesObservaciones, { ...opts, censored: true })}</tbody></table>`;
  }

  return html;
}
