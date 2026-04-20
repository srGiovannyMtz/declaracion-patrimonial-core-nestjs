import { row, sectionHeader, ningunoText, seccionNoCompletada, questionnaireHeader, questionnaireFooter, questionnaireTable, catalogValue, RowOptions } from '../helpers/row.helper';

export function renderPrestamo(data: any, color: string, opts: RowOptions): string {
  if (!data) return sectionHeader('Préstamos o Comodatos', color) + seccionNoCompletada();

  let html = sectionHeader('Préstamos o Comodatos', color);

  if (data.ninguno) {
    html += ningunoText();
    return html;
  }

  const items = data.prestamo ?? [];
  if (items.length === 0) {
    html += ningunoText();
  } else {
    for (let i = 0; i < items.length; i++) {
      const p = items[i];
      let rows = questionnaireHeader(`Préstamo ${i + 1}`, p.tipoOperacion ?? '', color);

      if (p.tipoBien?.inmueble) {
        rows += row('Tipo de Inmueble', catalogValue(p.tipoBien.inmueble.tipoInmueble), opts);
        if (p.tipoBien.inmueble.domicilioMexico) {
          const dm = p.tipoBien.inmueble.domicilioMexico;
          rows += row('Ubicación - Calle', dm.calle, { ...opts, censored: true });
          rows += row('Ubicación - Número Exterior', dm.numeroExterior, { ...opts, censored: true });
          rows += row('Ubicación - Número Interior', dm.numeroInterior, { ...opts, censored: true });
          rows += row('Ubicación - Ciudad / Localidad', dm.coloniaLocalidad, { ...opts, censored: true });
          rows += row('Ubicación - Municipio / Alcaldía', dm.municipioAlcaldia?.valor ?? dm.municipioAlcaldia, { ...opts, censored: true });
          rows += row('Ubicación - Entidad Federativa', dm.entidadFederativa?.valor ?? dm.entidadFederativa, { ...opts, censored: true });
          rows += row('Ubicación - Código Postal', dm.codigoPostal, { ...opts, censored: true });
        }
        if (p.tipoBien.inmueble.domicilioExtranjero) {
          const de = p.tipoBien.inmueble.domicilioExtranjero;
          rows += row('Ubicación - Calle', de.calle, { ...opts, censored: true });
          rows += row('Ubicación - Número Exterior', de.numeroExterior, { ...opts, censored: true });
          rows += row('Ubicación - Número Interior', de.numeroInterior, { ...opts, censored: true });
          rows += row('Ubicación - Ciudad / Localidad', de.ciudadLocalidad, { ...opts, censored: true });
          rows += row('Ubicación - Estado / Provincia', de.estadoProvincia, { ...opts, censored: true });
          rows += row('Ubicación - País', de.pais, { ...opts, censored: true });
          rows += row('Ubicación - Código Postal', de.codigoPostal, { ...opts, censored: true });
        }
      }
      if (p.tipoBien?.vehiculo) {
        rows += row('Tipo de Vehículo', catalogValue(p.tipoBien.vehiculo.tipo), opts);
        rows += row('Marca', p.tipoBien.vehiculo.marca, opts);
        rows += row('Modelo', p.tipoBien.vehiculo.modelo, opts);
        rows += row('Año', p.tipoBien.vehiculo.anio?.toString(), opts);
        rows += row('Número de Serie / Registro', p.tipoBien.vehiculo.numeroSerieRegistro, { ...opts, censored: true });
        if (p.tipoBien.vehiculo.lugarRegistro) {
          const lr = p.tipoBien.vehiculo.lugarRegistro;
          rows += row('Lugar de Registro - País', lr.pais, { ...opts, censored: true });
          rows += row('Lugar de Registro - Entidad Federativa', lr.entidadFederativa?.valor ?? lr.entidadFederativa, { ...opts, censored: true });
        }
      }

      if (p.duenoTitular) {
        const censurarTitular = opts?.transparency && p.duenoTitular.tipoDuenoTitular === 'FISICA';
        rows += row('Tipo Dueño/Titular', p.duenoTitular.tipoDuenoTitular, opts);
        rows += row('Nombre del Titular', p.duenoTitular.nombreTitular, censurarTitular ? { ...opts, censored: true } : opts);
        rows += row('RFC Titular', p.duenoTitular.rfc, censurarTitular ? { ...opts, censored: true } : opts);
        rows += row('Relación con Titular', p.duenoTitular.relacionConTitular, censurarTitular ? { ...opts, censored: true } : opts);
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
