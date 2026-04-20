import { row, sectionHeader, ningunoText, seccionNoCompletada, questionnaireHeader, questionnaireFooter, questionnaireTable, catalogValue, RowOptions } from '../helpers/row.helper';
import { formatMonto } from '../helpers/monto.helper';

export function renderBeneficiosPrivados(data: any, color: string, opts: RowOptions): string {
  if (!data) return sectionHeader('Beneficios Privados', color) + seccionNoCompletada();

  let html = sectionHeader('Beneficios Privados', color);

  if (data.ninguno) {
    html += ningunoText();
    return html;
  }

  const items = data.beneficio ?? [];
  if (items.length === 0) {
    html += ningunoText();
  } else {
    for (let i = 0; i < items.length; i++) {
      const b = items[i];
      let rows = questionnaireHeader(`Beneficio ${i + 1}`, catalogValue(b.tipoBeneficio), color);
      rows += row('Tipo de Operación', b.tipoOperacion, opts);
      rows += row('Tipo de Persona', b.tipoPersona, opts);
      const beneficiarios: any[] = b.beneficiario ?? [];
      for (let j = 0; j < beneficiarios.length; j++) {
        const ben = beneficiarios[j];
        const lbl = beneficiarios.length > 1 ? `Beneficiario ${j + 1}` : 'Beneficiario';
        const censurarBen = opts?.transparency && ben?.clave !== 'DC' && ben?.clave !== 'OTRO';
        rows += row(lbl, catalogValue(ben), censurarBen ? { ...opts, censored: true } : opts);
      }
      if (b.otorgante) {
        const censurarOtorgante = opts?.transparency && b.otorgante.tipoPersona === 'FISICA';
        rows += row('Otorgante - Tipo Persona', b.otorgante.tipoPersona, opts);
        rows += row('Otorgante - Nombre / Razón Social', b.otorgante.nombreRazonSocial, censurarOtorgante ? { ...opts, censored: true } : opts);
        rows += row('Otorgante - RFC', b.otorgante.rfc, { ...opts, censored: true });
      }
      rows += row('Forma de Recepción', b.formaRecepcion, opts);
      rows += row('Monto Mensual Aproximado', formatMonto(b.montoMensualAproximado), opts);
      rows += row('Sector', catalogValue(b.sector), opts);
      if (b.especifiqueBeneficio) {
        rows += row('Especifique', b.especifiqueBeneficio, opts);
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
