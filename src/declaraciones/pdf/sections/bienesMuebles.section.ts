import { row, sectionHeader, ningunoText, seccionNoCompletada, questionnaireHeader, questionnaireFooter, questionnaireTable, catalogValue, formatDate, titularRows, isTitularDeclarante, itemCensurado, RowOptions } from '../helpers/row.helper';
import { formatMonto } from '../helpers/monto.helper';

export function renderBienesMuebles(data: any, color: string, opts: RowOptions): string {
  if (!data) return sectionHeader('Bienes Muebles', color) + seccionNoCompletada();

  let html = sectionHeader('Bienes Muebles', color);

  if (data.ninguno) {
    html += ningunoText();
    return html;
  }

  const items = data.bienMueble ?? [];
  if (items.length === 0) {
    html += ningunoText();
  } else {
    for (let i = 0; i < items.length; i++) {
      const b = items[i];
      let rows = questionnaireHeader(`Bien Mueble ${i + 1}`, catalogValue(b.tipoBien), color);

      if (opts?.transparency && !isTitularDeclarante(b.titular)) {
        rows += itemCensurado();
      } else {
        rows += row('Tipo de Operación', b.tipoOperacion, opts);
        rows += titularRows(b.titular, opts);
        rows += row('Descripción General', b.descripcionGeneralBien, opts);
        rows += row('Forma de Adquisición', catalogValue(b.formaAdquisicion), opts);
        rows += row('Forma de Pago', b.formaPago, opts);
        rows += row('Valor de Adquisición', formatMonto(b.valorAdquisicion), opts);
        rows += row('Fecha de Adquisición', formatDate(b.fechaAdquisicion), opts);

        // Terceros: si hay copropiedad con terceros (CTER) y el tercero es persona física → censurar nombre/RFC
        const hasCopropiedad = opts?.transparency
          && (b.titular ?? []).some((t: any) => (typeof t === 'string' ? t : t?.clave) === 'CTER');
        const terceros: any[] = b.tercero ?? [];
        for (let j = 0; j < terceros.length; j++) {
          const t = terceros[j];
          const lbl = terceros.length > 1 ? `Tercero ${j + 1}` : 'Tercero';
          const censurarTercero = hasCopropiedad && t.tipoPersona === 'FISICA';
          rows += row(`${lbl} - Tipo persona`, t.tipoPersona, opts);
          rows += row(`${lbl} - Nombre / Razón social`, t.nombreRazonSocial, censurarTercero ? { ...opts, censored: true } : opts);
          rows += row(`${lbl} - RFC`, t.rfc, { ...opts, censored: true });
        }

        // Transmisores: si es persona física en modo transparencia → censurar nombre/RFC y relación
        // excepto cuando la relación es NINGUNO (NIN) u OTRO
        const transmisores: any[] = b.transmisor ?? [];
        for (let j = 0; j < transmisores.length; j++) {
          const t = transmisores[j];
          const lbl = transmisores.length > 1 ? `Transmisor ${j + 1}` : 'Transmisor';
          const censurarTransmisor = opts?.transparency && t.tipoPersona === 'FISICA';
          const relacionClave: string = t.relacion?.clave ?? '';
          const relacionPublica = relacionClave === 'NIN' || relacionClave === 'OTRO';
          rows += row(`${lbl} - Tipo persona`, t.tipoPersona, opts);
          rows += row(`${lbl} - Nombre / Razón social`, t.nombreRazonSocial, censurarTransmisor ? { ...opts, censored: true } : opts);
          rows += row(`${lbl} - RFC`, t.rfc, { ...opts, censored: true });
          rows += row(`${lbl} - Relación`, catalogValue(t.relacion), censurarTransmisor && !relacionPublica ? { ...opts, censored: true } : opts);
        }

        if (b.tipoOperacion === 'BAJA' && b.motivoBaja) {
          rows += row('Motivo de Baja', catalogValue(b.motivoBaja), opts);
          if (b.motivoBaja?.clave === 'OTRO') {
            rows += row('Especifique Motivo', b.motivoBaja?.valor, opts);
          }
        }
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
