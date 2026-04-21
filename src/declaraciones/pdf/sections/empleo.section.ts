import { row, sectionHeader, seccionNoCompletada, formatDate, RowOptions } from '../helpers/row.helper';

export function renderEmpleo(data: any, color: string, opts: RowOptions): string {
  if (!data) return sectionHeader('Datos del Empleo, Cargo o Comisión', color) + seccionNoCompletada();

  let rows = '';
  rows += row('Tipo de Operación', data.tipoOperacion, opts);
  rows += row('Nivel / Orden de Gobierno', data.nivelOrdenGobierno, opts);
  rows += row('Ámbito Público', data.ambitoPublico, opts);
  rows += row('Nombre del Ente Público', data.nombreEntePublico, opts);
  rows += row('Área de Adscripción', data.areaAdscripcion, opts);
  rows += row('Empleo, Cargo o Comisión', data.empleoCargoComision, opts);
  rows += row('¿Está contratado por honorarios?', data.contratadoPorHonorarios === true ? 'Sí' : data.contratadoPorHonorarios === false ? 'No' : 'Sin dato', opts);
  rows += row('Nivel del Empleo', data.nivelEmpleoCargoComision, opts);
  rows += row('Función Principal', data.funcionPrincipal, opts);
  rows += row('Fecha Toma de Posesión', formatDate(data.fechaTomaPosesion), opts);

  if (data.telefonoOficina) {
    rows += row('Teléfono de Oficina', data.telefonoOficina.telefono, opts);
    if (data.telefonoOficina.extension) {
      rows += row('Extensión', data.telefonoOficina.extension, opts);
    }
  }

  if (data.domicilioMexico) {
    const dm = data.domicilioMexico;
    rows += row('Calle (Oficina)', dm.calle, opts);
    rows += row('Número Exterior (Oficina)', dm.numeroExterior, opts);
    rows += row('Colonia (Oficina)', dm.coloniaLocalidad, opts);
    rows += row('Municipio (Oficina)', dm.municipioAlcaldia?.valor ?? dm.municipioAlcaldia, opts);
    rows += row('Entidad Federativa (Oficina)', dm.entidadFederativa?.valor ?? dm.entidadFederativa, opts);
    rows += row('Código Postal (Oficina)', dm.codigoPostal, opts);
  } 
  
  if (data.domicilioExtranjero) {
    const de = data.domicilioExtranjero;
    rows += row('Calle (Oficina)', de.calle, opts);
    rows += row('Número Exterior (Oficina)', de.numeroExterior, opts);
    rows += row('Número Interior (Oficina)', de.numeroInterior, opts);
    rows += row('Ciudad / Localidad (Oficina)', de.ciudadLocalidad, opts);
    rows += row('Estado / Provincia (Oficina)', de.estadoProvincia, opts);
    rows += row('País (Oficina)', de.pais, opts);
    rows += row('Código Postal (Oficina)', de.codigoPostal, opts);
  }


  if (data.aclaracionesObservaciones) {
    rows += row('Aclaraciones / Observaciones', data.aclaracionesObservaciones, { ...opts, censored: true });
  }

  return sectionHeader('Datos del Empleo, Cargo o Comisión', color)
    + `<table class="table"><tbody>${rows}</tbody></table>`;
}
