import { row, sectionHeader, categoryTitle, seccionNoCompletada, formatDate, RowOptions } from '../helpers/row.helper';

function renderEmpleoRows(e: any, opts: RowOptions): string {
  let rows = '';
  rows += row('Nivel / Orden de Gobierno', e.nivelOrdenGobierno, opts);
  rows += row('Ámbito Público', e.ambitoPublico, opts);
  rows += row('Nombre del Ente Público', e.nombreEntePublico, opts);
  rows += row('Área de Adscripción', e.areaAdscripcion, opts);
  rows += row('Empleo, Cargo o Comisión', e.empleoCargoComision, opts);
  rows += row('¿Está contratado por honorarios?', e.contratadoPorHonorarios === true ? 'Sí' : e.contratadoPorHonorarios === false ? 'No' : 'Sin dato', opts);
  rows += row('Nivel del Empleo', e.nivelEmpleoCargoComision, opts);
  rows += row('Función Principal', e.funcionPrincipal, opts);
  rows += row('Fecha Toma de Posesión', formatDate(e.fechaTomaPosesion), opts);

  if (e.telefonoOficina) {
    rows += row('Teléfono de Oficina', e.telefonoOficina.telefono, opts);
    if (e.telefonoOficina.extension) {
      rows += row('Extensión', e.telefonoOficina.extension, opts);
    }
  }

  if (e.domicilioMexico) {
    const dm = e.domicilioMexico;
    rows += row('Calle (Oficina)', dm.calle, opts);
    rows += row('Número Exterior (Oficina)', dm.numeroExterior, opts);
    rows += row('Número Interior (Oficina)', dm.numeroInterior, opts);
    rows += row('Colonia (Oficina)', dm.coloniaLocalidad, opts);
    rows += row('Municipio (Oficina)', dm.municipioAlcaldia?.valor ?? dm.municipioAlcaldia, opts);
    rows += row('Entidad Federativa (Oficina)', dm.entidadFederativa?.valor ?? dm.entidadFederativa, opts);
    rows += row('Código Postal (Oficina)', dm.codigoPostal, opts);
  }

  if (e.domicilioExtranjero) {
    const de = e.domicilioExtranjero;
    rows += row('Calle (Oficina)', de.calle, opts);
    rows += row('Número Exterior (Oficina)', de.numeroExterior, opts);
    rows += row('Número Interior (Oficina)', de.numeroInterior, opts);
    rows += row('Ciudad / Localidad (Oficina)', de.ciudadLocalidad, opts);
    rows += row('Estado / Provincia (Oficina)', de.estadoProvincia, opts);
    rows += row('País (Oficina)', de.pais, opts);
    rows += row('Código Postal (Oficina)', de.codigoPostal, opts);
  }

  if (e.aclaracionesObservaciones) {
    rows += row('Aclaraciones / Observaciones', e.aclaracionesObservaciones, { ...opts, censored: true });
  }

  return rows;
}

export function renderEmpleo(data: any, color: string, opts: RowOptions): string {
  if (!data) return sectionHeader('Datos del Empleo, Cargo o Comisión', color) + seccionNoCompletada();

  let html = sectionHeader('Datos del Empleo, Cargo o Comisión', color);

  let mainRows = '';
  mainRows += row('Tipo de Operación', data.tipoOperacion, opts);
  mainRows += renderEmpleoRows(data, opts);
  html += `<table class="table"><tbody>${mainRows}</tbody></table>`;

  // Solo en declaración de Modificación
  if (data.cuentaConOtroCargoPublico != null) {
    html += categoryTitle('Otro Empleo, Cargo o Comisión en el Servicio Público', color);
    let otroRows = row('¿Cuenta con otro empleo, cargo o comisión en el servicio público distinto al declarado?', data.cuentaConOtroCargoPublico === true ? 'Sí' : 'No', opts);

    if (data.cuentaConOtroCargoPublico === true && data.otroEmpleoCargoComision) {
      otroRows += renderEmpleoRows(data.otroEmpleoCargoComision, opts);
    }

    html += `<table class="table"><tbody>${otroRows}</tbody></table>`;
  }

  return html;
}
