import { row, sectionHeader, categoryTitle, ningunoText, seccionNoCompletada, seccionCensurada, questionnaireHeader, questionnaireFooter, questionnaireTable, catalogValue, formatDate, sectorRows, RowOptions } from '../helpers/row.helper';
import { formatMonto } from '../helpers/monto.helper';

export function renderDependientes(data: any, color: string, opts: RowOptions): string {

  if (opts?.transparency) {
    return sectionHeader('Dependientes Económicos', color) + seccionCensurada();
  }

  if (!data) return sectionHeader('Dependientes Económicos', color) + seccionNoCompletada();

  let html = sectionHeader('Dependientes Económicos', color);

  if (data.ninguno) {
    html += ningunoText();
    return html;
  }

  const items = data.dependienteEconomico ?? [];
  if (items.length === 0) {
    html += ningunoText();
  } else {
    for (let i = 0; i < items.length; i++) {
      const dep = items[i];
      const nombreCompleto = [dep.nombre, dep.primerApellido, dep.segundoApellido].filter(Boolean).join(' ');

      // --- Datos personales ---
      let rows = questionnaireHeader(`Dependiente ${i + 1}`, nombreCompleto, color);
      rows += row('Nombre Completo', nombreCompleto, opts);
      rows += row('Fecha de Nacimiento', formatDate(dep.fechaNacimiento), opts);
      rows += row('RFC', dep.rfc, opts);
      rows += row('Parentesco o Relación', catalogValue(dep.parentescoRelacion), opts);
      rows += row('Extranjero', dep.extranjero === true ? 'Sí' : dep.extranjero === false ? 'No' : 'Sin dato', opts);
      rows += row('CURP', dep.curp, opts);
      rows += row('Habita Domicilio del Declarante', dep.habitaDomicilioDeclarante === true ? 'Sí' : dep.habitaDomicilioDeclarante === false ? 'No' : 'Sin dato', opts);
      rows += row('Lugar Donde Reside', dep.lugarDondeReside, opts);

      // --- Domicilio en México ---
      if (dep.domicilioMexico) {
        const dm = dep.domicilioMexico;
        rows += questionnaireFooter(color);
        html += questionnaireTable(rows);
        rows = '';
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

      // --- Domicilio en el Extranjero ---
      if (dep.domicilioExtranjero) {
        if (rows.length > 0) {
          rows += questionnaireFooter(color);
          html += questionnaireTable(rows);
          rows = '';
        }
        const de = dep.domicilioExtranjero;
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
      const claveLab = dep.actividadLaboral?.clave;
      if (rows.length > 0) {
        rows += questionnaireFooter(color);
        html += questionnaireTable(rows);
        rows = '';
      }
      html += categoryTitle('Actividad Laboral', color);
      let labRows = '';
      labRows += row('Actividad Laboral', catalogValue(dep.actividadLaboral), opts);

      if (claveLab === 'NIN') {
        html += `<table class="table"><tbody>${labRows}</tbody></table>`;
      } else if (claveLab === 'PUB' && dep.actividadLaboralSectorPublico) {
        const ap = dep.actividadLaboralSectorPublico;
        labRows += row('Nivel / Orden de Gobierno', ap.nivelOrdenGobierno, opts);
        labRows += row('Ámbito Público', ap.ambitoPublico, opts);
        labRows += row('Nombre del Ente Público', ap.nombreEntePublico, opts);
        labRows += row('Área de Adscripción', ap.areaAdscripcion, opts);
        labRows += row('Empleo, Cargo ó Comisión', ap.empleoCargoComision, opts);
        labRows += row('Función Principal', ap.funcionPrincipal, opts);
        labRows += row('Salario Mensual Neto', formatMonto(ap.salarioMensualNeto), opts);
        labRows += row('Fecha de Ingreso', formatDate(ap.fechaIngreso), opts);
        html += `<table class="table"><tbody>${labRows}</tbody></table>`;
      } else if ((claveLab === 'PRI' || claveLab === 'OTRO') && dep.actividadLaboralSectorPrivadoOtro) {
        const apv = dep.actividadLaboralSectorPrivadoOtro;
        labRows += row('Nombre de Empresa, Sociedad ó Asociación', apv.nombreEmpresaSociedadAsociacion, opts);
        labRows += row('RFC', apv.rfc, opts);
        labRows += row('Empleo, Cargo ó Comisión', apv.empleoCargoComision ?? apv.empleoCargo, opts);
        labRows += row('Fecha de Ingreso', formatDate(apv.fechaIngreso), opts);
        labRows += row('Salario Mensual Neto', formatMonto(apv.salarioMensualNeto), opts);
        labRows += row('Proveedor / Contratista del Gobierno', apv.proveedorContratistaGobierno === true ? 'Sí' : apv.proveedorContratistaGobierno === false ? 'No' : 'Sin dato', opts);
        labRows += sectorRows(apv.sector, opts);
        html += `<table class="table"><tbody>${labRows}</tbody></table>`;
      } else {
        html += `<table class="table"><tbody>${labRows}</tbody></table>`;
      }
    }
  }

  if (data.aclaracionesObservaciones) {
    html += `<table class="table"><tbody>${row('Aclaraciones / Observaciones', data.aclaracionesObservaciones, opts)}</tbody></table>`;
  }

  return html;
}
