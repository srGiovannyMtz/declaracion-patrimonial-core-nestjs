import { row, sectionHeader, ningunoText, seccionNoCompletada, questionnaireHeader, questionnaireFooter, questionnaireTable, catalogValue, formatDate, titularRows, isTitularDeclarante, itemCensurado, RowOptions } from '../helpers/row.helper';
import { formatMonto } from '../helpers/monto.helper';

export function renderBienesInmuebles(data: any, color: string, opts: RowOptions): string {
  if (!data) return sectionHeader('Bienes Inmuebles', color) + seccionNoCompletada();

  let html = sectionHeader('Bienes Inmuebles', color);

  if (data.ninguno) {
    html += ningunoText();
    return html;
  }

  const items = data.bienInmueble ?? [];
  if (items.length === 0) {
    html += ningunoText();
  } else {
    for (let i = 0; i < items.length; i++) {
      const bien = items[i];
      let rows = questionnaireHeader(`Bien Inmueble ${i + 1}`, catalogValue(bien.tipoInmueble), color);

      if (opts?.transparency && !isTitularDeclarante(bien.titular)) {
        rows += itemCensurado();
      } else {
        rows += row('Tipo de Operación', bien.tipoOperacion, opts);
        rows += titularRows(bien.titular, opts);
        rows += row('Porcentaje de Propiedad', bien.porcentajePropiedad != null ? `${bien.porcentajePropiedad}%` : null, opts);
        rows += row('Superficie del Terreno', bien.superficieTerreno ? `${bien.superficieTerreno.valor} ${bien.superficieTerreno.unidad ?? 'm²'}` : null, opts);
        rows += row('Superficie de Construcción', bien.superficieConstruccion ? `${bien.superficieConstruccion.valor} ${bien.superficieConstruccion.unidad ?? 'm²'}` : null, opts);
        rows += row('Forma de Adquisición', catalogValue(bien.formaAdquisicion), opts);
        rows += row('Forma de Pago', bien.formaPago, opts);
        rows += row('Valor de Adquisición', formatMonto(bien.valorAdquisicion), opts);
        rows += row('Moneda', bien.valorAdquisicion?.moneda, opts);
        rows += row('Fecha de Adquisición', formatDate(bien.fechaAdquisicion), opts);
        rows += row('Dato de Identificación', bien.datoIdentificacion, { ...opts, censored: true });
        rows += row('Valor Conforme a', bien.valorConformeA, opts);

        if (bien.tipoOperacion === 'BAJA' && bien.motivoBaja) {
          rows += row('Motivo de Baja', catalogValue(bien.motivoBaja), opts);
          if (bien.motivoBaja?.clave === 'OTRO') {
            rows += row('Especifique Motivo', bien.motivoBaja?.valor, opts);
          }
        }

        if (bien.domicilioMexico) {
          const dm = bien.domicilioMexico;
          rows += row('Ubicación - Calle', dm.calle, { ...opts, censored: true });
          rows += row('Ubicación - Número Exterior', dm.numeroExterior, { ...opts, censored: true });
          rows += row('Ubicación - Número Interior', dm.numeroInterior, { ...opts, censored: true });
          rows += row('Ubicación - Colonia / Localidad', dm.coloniaLocalidad, { ...opts, censored: true });
          rows += row('Ubicación - Municipio / Alcaldía', dm.municipioAlcaldia?.valor ?? dm.municipioAlcaldia, { ...opts, censored: true });
          rows += row('Ubicación - Entidad Federativa', dm.entidadFederativa?.valor ?? dm.entidadFederativa, { ...opts, censored: true });
          rows += row('Ubicación - Código Postal', dm.codigoPostal, { ...opts, censored: true });
        }
        if (bien.domicilioExtranjero) {
          const de = bien.domicilioExtranjero;
          rows += row('Ubicación - Calle', de.calle, { ...opts, censored: true });
          rows += row('Ubicación - Número Exterior', de.numeroExterior, { ...opts, censored: true });
          rows += row('Ubicación - Número Interior', de.numeroInterior, { ...opts, censored: true });
          rows += row('Ubicación - Ciudad / Localidad', de.ciudadLocalidad, { ...opts, censored: true });
          rows += row('Ubicación - Estado / Provincia', de.estadoProvincia, { ...opts, censored: true });
          rows += row('Ubicación - País', de.pais, { ...opts, censored: true });
          rows += row('Ubicación - Código Postal', de.codigoPostal, { ...opts, censored: true });
        }

        // Terceros: si hay copropiedad con terceros (CTER) y el tercero es persona física → censurar nombre/RFC
        const hasCopropiedad = opts?.transparency
          && (bien.titular ?? []).some((t: any) => (typeof t === 'string' ? t : t?.clave) === 'CTER');
        const terceros: any[] = bien.tercero ?? [];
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
        const transmisores: any[] = bien.transmisor ?? [];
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
