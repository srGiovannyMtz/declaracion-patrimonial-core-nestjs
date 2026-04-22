import { row, sectionHeader, ningunoText, seccionNoCompletada, questionnaireHeader, questionnaireFooter, questionnaireTable, catalogValue, formatDate, titularRows, isTitularDeclarante, itemCensurado, RowOptions } from '../helpers/row.helper';
import { formatMonto } from '../helpers/monto.helper';

export function renderVehiculos(data: any, color: string, opts: RowOptions): string {
  if (!data) return sectionHeader('Vehículos', color) + seccionNoCompletada();

  let html = sectionHeader('Vehículos', color);

  if (data.ninguno) {
    html += ningunoText();
    return html;
  }

  const items = data.vehiculo ?? [];
  if (items.length === 0) {
    html += ningunoText();
  } else {
    for (let i = 0; i < items.length; i++) {
      const v = items[i];
      let rows = questionnaireHeader(`Vehículo ${i + 1}`, catalogValue(v.tipoVehiculo), color);

      if (opts?.transparency && !isTitularDeclarante(v.titular)) {
        rows += itemCensurado();
      } else {
        rows += row('Tipo de Operación', v.tipoOperacion, opts);
        rows += titularRows(v.titular, opts);
        rows += row('Marca', v.marca, opts);
        rows += row('Modelo', v.modelo, opts);
        rows += row('Año', v.anio?.toString(), opts);
        rows += row('Número de Serie / Registro', v.numeroSerieRegistro, { ...opts, censored: true });
        if (v.lugarRegistro) {
          rows += row('País de Registro', v.lugarRegistro.pais, { ...opts, censored: true });
          rows += row('Entidad Federativa', catalogValue(v.lugarRegistro.entidadFederativa), { ...opts, censored: true });
        }
        rows += row('Forma de Adquisición', catalogValue(v.formaAdquisicion), opts);
        rows += row('Forma de Pago', v.formaPago, opts);
        rows += row('Valor de Adquisición', formatMonto(v.valorAdquisicion), opts);
        rows += row('Fecha de Adquisición', formatDate(v.fechaAdquisicion), opts);

        // Terceros: si hay copropiedad con terceros (CTER) y el tercero es persona física → censurar nombre/RFC
        const hasCopropiedad = opts?.transparency
          && (v.titular ?? []).some((t: any) => (typeof t === 'string' ? t : t?.clave) === 'CTER');
        const terceros: any[] = v.tercero ?? [];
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
        const transmisores: any[] = v.transmisor ?? [];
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

        if (v.tipoOperacion === 'BAJA' && v.motivoBaja) {
          rows += row('Motivo de Baja', catalogValue(v.motivoBaja), opts);
          if (v.motivoBaja?.clave === 'OTRO') {
            rows += row('Especifique Motivo', v.motivoBaja?.valor, opts);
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
