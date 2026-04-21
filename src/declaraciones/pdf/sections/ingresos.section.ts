import { row, sectionHeader, categoryTitle, seccionNoCompletada, questionnaireHeader, questionnaireFooter, questionnaireTable, RowOptions } from '../helpers/row.helper';
import { formatMonto } from '../helpers/monto.helper';

export function renderIngresos(data: any, color: string, opts: RowOptions): string {
  if (!data) return sectionHeader('Ingresos Netos del Declarante', color) + seccionNoCompletada();

  const tipo = opts.tipoDeclaracion ?? '';
  const esMensual = tipo === 'INICIAL';
  const esAnual = tipo === 'MODIFICACION';
  const esConclusion = tipo === 'CONCLUSION';

  // Títulos y campos según tipo de declaración
  const periodoLabel = esMensual ? 'Mensual' : (esAnual ? 'Anual' : 'de Conclusión');
  const sectionTitle = esMensual
    ? 'Ingresos Netos Mensuales del Declarante, Pareja y/o Dependientes Económicos'
    : esAnual
      ? 'Ingresos Netos Anuales del Declarante, Pareja y/o Dependientes Económicos (1 de enero al 31 de diciembre del año inmediato anterior)'
      : 'Ingresos Netos del Declarante, Pareja y/o Dependientes Económicos';

  // Campos principales según tipo
  const remuneracionField = esMensual
    ? data.remuneracionMensualCargoPublico
    : esAnual
      ? data.remuneracionAnualCargoPublico
      : data.remuneracionConclusionCargoPublico;

  const otrosIngresosField = esMensual
    ? data.otrosIngresosMensualesTotal
    : esAnual
      ? data.otrosIngresosAnualesTotal
      : data.otrosIngresosConclusionTotal;

  const otrosSubseccionesLabel = esMensual ? '(suma II.1 al II.4)' : '(suma II.1 al II.5)';

  let html = sectionHeader(sectionTitle, color);

  let mainRows = '';
  mainRows += row(`I. Remuneración ${periodoLabel} Neta del Declarante por Cargo Público`, formatMonto(remuneracionField), opts);
  mainRows += row(`II. Otros Ingresos ${periodoLabel === 'Mensual' ? 'Mensuales' : periodoLabel === 'Anual' ? 'Anuales' : 'de Conclusión'} del Declarante ${otrosSubseccionesLabel}`, formatMonto(otrosIngresosField), opts);
  html += `<table class="table"><tbody>${mainRows}</tbody></table>`;

  // II.1 Actividad industrial, comercial y/o empresarial
  const industrial = data.actividadIndustrialComercialEmpresarial;
  if (industrial) {
    html += categoryTitle('II.1 Actividad Industrial, Comercial y/o Empresarial (después de impuestos)', color);
    html += `<table class="table"><tbody>${row('Remuneración Total', formatMonto(industrial.remuneracionTotal), opts)}</tbody></table>`;
    for (const item of industrial.actividades ?? []) {
      let r = questionnaireHeader('Empresa / Razón Social', item.nombreRazonSocial ?? 'Sin dato', color);
      r += row('Nombre o Razón Social', item.nombreRazonSocial, opts);
      r += row('Tipo de Negocio', item.tipoNegocio, opts);
      r += row('Remuneración', formatMonto(item.remuneracion), opts);
      r += questionnaireFooter(color);
      html += questionnaireTable(r);
    }
  }

  // II.2 Actividad financiera
  const financiera = data.actividadFinanciera;
  if (financiera) {
    html += categoryTitle('II.2 Actividad Financiera — Rendimientos o Ganancias (después de impuestos)', color);
    html += `<table class="table"><tbody>${row('Remuneración Total', formatMonto(financiera.remuneracionTotal), opts)}</tbody></table>`;
    for (const item of financiera.actividades ?? []) {
      let r = questionnaireHeader('Instrumento', item.tipoInstrumento?.valor ?? item.tipoInstrumento ?? 'Sin dato', color);
      r += row('Tipo de Instrumento que Generó el Rendimiento o Ganancia', item.tipoInstrumento?.valor ?? item.tipoInstrumento, opts);
      r += row('Remuneración', formatMonto(item.remuneracion), opts);
      r += questionnaireFooter(color);
      html += questionnaireTable(r);
    }
  }

  // II.3 Servicios profesionales
  const servicios = data.serviciosProfesionales;
  if (servicios) {
    html += categoryTitle('II.3 Servicios Profesionales, Consejos, Consultorías y/o Asesorías (después de impuestos)', color);
    html += `<table class="table"><tbody>${row('Remuneración Total', formatMonto(servicios.remuneracionTotal), opts)}</tbody></table>`;
    for (const item of servicios.servicios ?? []) {
      let r = questionnaireHeader('Servicio', item.tipoServicio ?? 'Sin dato', color);
      r += row('Tipo de Servicio Prestado', item.tipoServicio, opts);
      r += row('Remuneración', formatMonto(item.remuneracion), opts);
      r += questionnaireFooter(color);
      html += questionnaireTable(r);
    }
  }

  // II.4 Enajenación de bienes (solo Modificacion y Conclusion)
  if (!esMensual) {
    const enajenacion = data.enajenacionBienes;
    if (enajenacion) {
      html += categoryTitle('II.4 Enajenación de Bienes (después de impuestos)', color);
      html += `<table class="table"><tbody>${row('Remuneración Total', formatMonto(enajenacion.remuneracionTotal), opts)}</tbody></table>`;
      for (const item of enajenacion.bienes ?? []) {
        let r = questionnaireHeader('Bien Enajenado', item.tipoBienEnajenado ?? 'Sin dato', color);
        r += row('Tipo de Bien Enajenado', item.tipoBienEnajenado, opts);
        r += row('Remuneración', formatMonto(item.remuneracion), opts);
        r += questionnaireFooter(color);
        html += questionnaireTable(r);
      }
    }
  }

  // II.4 / II.5 Otros ingresos no considerados
  const numOtros = esMensual ? 'II.4' : 'II.5';
  const otros = data.otrosIngresos;
  if (otros) {
    html += categoryTitle(`${numOtros} Otros Ingresos No Considerados en los Anteriores (después de impuestos)`, color);
    html += `<table class="table"><tbody>${row('Remuneración Total', formatMonto(otros.remuneracionTotal), opts)}</tbody></table>`;
    for (const item of otros.ingresos ?? []) {
      let r = questionnaireHeader('Tipo de Ingreso', item.tipoIngreso ?? 'Sin dato', color);
      r += row('Tipo de Ingreso (arrendamiento, regalía, sorteos, donaciones, etc.)', item.tipoIngreso, opts);
      r += row('Remuneración', formatMonto(item.remuneracion), opts);
      r += questionnaireFooter(color);
      html += questionnaireTable(r);
    }
  }

  // Campos de totales según tipo de declaración
  const netoDeclaranteField = esMensual
    ? data.ingresoMensualNetoDeclarante
    : esAnual
      ? data.ingresoAnualNetoDeclarante
      : data.ingresoConclusionNetoDeclarante;

  const netoParejaDependienteField = esMensual
    ? data.ingresoMensualNetoParejaDependiente
    : esAnual
      ? data.ingresoAnualNetoParejaDependiente
      : data.ingresoConclusionNetoParejaDependiente;

  const totalField = esMensual
    ? data.totalIngresosMensualesNetos
    : esAnual
      ? data.totalIngresosAnualesNetos
      : data.totalIngresosConclusionNetos;

  const periodicidad = esMensual ? 'Mensuales' : esAnual ? 'Anuales' : 'de Conclusión';

  let totalsRows = '';
  totalsRows += row(`A. Ingreso ${periodicidad.replace('de ', '')} Neto del Declarante (I + II)`, formatMonto(netoDeclaranteField), opts);
  totalsRows += row(`B. Ingreso ${periodicidad.replace('de ', '')} Neto de la Pareja y/o Dependientes Económicos`, formatMonto(netoParejaDependienteField), { ...opts, censored: true });
  totalsRows += row(`C. Total de Ingresos ${periodicidad} Netos (A + B)`, formatMonto(totalField), opts);
  html += `<table class="table"><tbody>${totalsRows}</tbody></table>`;

  if (data.aclaracionesObservaciones) {
    html += `<table class="table"><tbody>${row('Aclaraciones / Observaciones', data.aclaracionesObservaciones, { ...opts, censored: true })}</tbody></table>`;
  }

  return html;
}

