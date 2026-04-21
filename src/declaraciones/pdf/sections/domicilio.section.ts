import { row, sectionHeader, seccionNoCompletada, seccionCensurada, RowOptions } from '../helpers/row.helper';

export function renderDomicilio(data: any, color: string, opts: RowOptions): string {
  if (opts?.transparency) {
    return sectionHeader('Domicilio del Declarante', color) + seccionCensurada();
  }

  if (!data) return sectionHeader('Domicilio del Declarante', color) + seccionNoCompletada();

  let rows = '';

  if (data.domicilioMexico) {
    const dm = data.domicilioMexico;
    rows += row('Domicilio del declarante', 'México', opts);
    rows += row('Calle', dm.calle, opts);
    rows += row('Número Exterior', dm.numeroExterior, opts);
    rows += row('Número Interior', dm.numeroInterior, opts);
    rows += row('Colonia / Localidad', dm.coloniaLocalidad, opts);
    rows += row('Municipio / Alcaldía', dm.municipioAlcaldia?.valor ?? dm.municipioAlcaldia, opts);
    rows += row('Entidad Federativa', dm.entidadFederativa?.valor ?? dm.entidadFederativa, opts);
    rows += row('Código Postal', dm.codigoPostal, opts);
  }

  if (data.domicilioExtranjero) {
    const de = data.domicilioExtranjero;
    rows += row('Calle', de.calle, opts);
    rows += row('Número Exterior', de.numeroExterior, opts);
    rows += row('Número Interior', de.numeroInterior, opts);
    rows += row('Ciudad / Localidad', de.ciudadLocalidad, opts);
    rows += row('Estado / Provincia', de.estadoProvincia, opts);
    rows += row('País', de.pais, opts);
    rows += row('Código Postal', de.codigoPostal, opts);
  }

  if (data.aclaracionesObservaciones) {
    rows += row('Aclaraciones / Observaciones', data.aclaracionesObservaciones, opts);
  }

  return sectionHeader('Domicilio del Declarante', color)
    + `<table class="table"><tbody>${rows}</tbody></table>`;
}
