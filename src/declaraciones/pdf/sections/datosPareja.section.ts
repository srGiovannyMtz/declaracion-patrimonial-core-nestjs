import { row, sectionHeader, categoryTitle, ningunoText, seccionNoCompletada, seccionCensurada, catalogValue, formatDate, sectorRows, RowOptions } from '../helpers/row.helper';
import { formatMonto } from '../helpers/monto.helper';

export function renderDatosPareja(data: any, color: string, opts: RowOptions): string {
  if (opts?.transparency) {
    return sectionHeader('Datos de la Pareja', color) + seccionCensurada();
  }

  if (!data) return sectionHeader('Datos de la Pareja', color) + seccionNoCompletada();

  let html = sectionHeader('Datos de la Pareja', color);

  if (data.ninguno) {
    html += ningunoText();
    return html;
  }

  // --- Datos personales ---
  const nombreCompleto = [data.nombre, data.primerApellido, data.segundoApellido].filter(Boolean).join(' ');
  let rows = '';
  rows += row('Nombre Completo', nombreCompleto, opts);
  rows += row('Fecha de Nacimiento', formatDate(data.fechaNacimiento), opts);
  rows += row('RFC', data.rfc, opts);
  rows += row('CURP', data.curp, opts);
  rows += row('Relación con Declarante', data.relacionConDeclarante, opts);
  rows += row('Ciudadano Extranjero', data.ciudadanoExtranjero === true ? 'Sí' : data.ciudadanoExtranjero === false ? 'No' : 'Sin dato', opts);
  rows += row('Es Dependiente Económico', data.esDependienteEconomico === true ? 'Sí' : data.esDependienteEconomico === false ? 'No' : 'Sin dato', opts);
  rows += row('Habita Domicilio del Declarante', data.habitaDomicilioDeclarante === true ? 'Sí' : data.habitaDomicilioDeclarante === false ? 'No' : 'Sin dato', opts);
  rows += row('Lugar Donde Reside', data.lugarDondeReside, opts);
  html += `<table class="table"><tbody>${rows}</tbody></table>`;

  // --- Domicilio ---
  if (data.domicilioMexico) {
    const dm = data.domicilioMexico;
    html += categoryTitle('Domicilio en México', color);
    let dr = '';
    dr += row('Calle', dm.calle, opts);
    dr += row('Número Exterior', dm.numeroExterior, opts);
    dr += row('Número Interior', dm.numeroInterior, opts);
    dr += row('Colonia / Localidad', dm.coloniaLocalidad, opts);
    dr += row('Municipio / Alcaldía', catalogValue(dm.municipioAlcaldia), opts);
    dr += row('Entidad Federativa', catalogValue(dm.entidadFederativa), opts);
    dr += row('Código Postal', dm.codigoPostal, opts);
    html += `<table class="table"><tbody>${dr}</tbody></table>`;
  }

  if (data.domicilioExtranjero) {
    const de = data.domicilioExtranjero;
    html += categoryTitle('Domicilio en el Extranjero', color);
    let dr = '';
    dr += row('Calle', de.calle, opts);
    dr += row('Número Exterior', de.numeroExterior, opts);
    dr += row('Número Interior', de.numeroInterior, opts);
    dr += row('Ciudad / Localidad', de.ciudadLocalidad, opts);
    dr += row('Estado / Provincia', de.estadoProvincia, opts);
    dr += row('País', de.pais, opts);
    dr += row('Código Postal', de.codigoPostal, opts);
    html += `<table class="table"><tbody>${dr}</tbody></table>`;
  }

  // --- Actividad laboral ---
  const claveLab = data.actividadLaboral?.clave;
  html += categoryTitle('Actividad Laboral', color);
  let labRows = '';
  labRows += row('Actividad Laboral', catalogValue(data.actividadLaboral), opts);

  if (claveLab === 'NIN') {
    html += `<table class="table"><tbody>${labRows}</tbody></table>`;
  } else if (claveLab === 'PUB' && data.actividadLaboralSectorPublico) {
    const ap = data.actividadLaboralSectorPublico;
    labRows += row('Nivel / Orden de Gobierno', ap.nivelOrdenGobierno, opts);
    labRows += row('Ámbito Público', ap.ambitoPublico, opts);
    labRows += row('Nombre del Ente Público', ap.nombreEntePublico, opts);
    labRows += row('Área de Adscripción', ap.areaAdscripcion, opts);
    labRows += row('Empleo, Cargo ó Comisión', ap.empleoCargoComision, opts);
    labRows += row('Función Principal', ap.funcionPrincipal, opts);
    labRows += row('Salario Mensual Neto', formatMonto(ap.salarioMensualNeto), opts);
    labRows += row('Fecha de Ingreso', formatDate(ap.fechaIngreso), opts);
    html += `<table class="table"><tbody>${labRows}</tbody></table>`;
  } else if ((claveLab === 'PRI' || claveLab === 'OTRO') && data.actividadLaboralSectorPrivadoOtro) {
    const apv = data.actividadLaboralSectorPrivadoOtro;
    labRows += row('Nombre de Empresa, Sociedad ó Asociación', apv.nombreEmpresaSociedadAsociacion, opts);
    labRows += row('Empleo ó Cargo', apv.empleoCargoComision ?? apv.empleoCargo, opts);
    labRows += row('RFC', apv.rfc, opts);
    labRows += row('Fecha de Ingreso', formatDate(apv.fechaIngreso), opts);
    labRows += sectorRows(apv.sector, opts);
    labRows += row('Salario Mensual Neto', formatMonto(apv.salarioMensualNeto), opts);
    labRows += row('Proveedor / Contratista del Gobierno', apv.proveedorContratistaGobierno === true ? 'Sí' : apv.proveedorContratistaGobierno === false ? 'No' : 'Sin dato', opts);
    html += `<table class="table"><tbody>${labRows}</tbody></table>`;
  } else {
    html += `<table class="table"><tbody>${labRows}</tbody></table>`;
  }

  if (data.aclaracionesObservaciones) {
    html += `<table class="table"><tbody>${row('Aclaraciones / Observaciones', data.aclaracionesObservaciones, opts)}</tbody></table>`;
  }

  return html;
}
