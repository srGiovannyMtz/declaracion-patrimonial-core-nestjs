import { row, sectionHeader, categoryTitle, seccionNoCompletada, questionnaireHeader, questionnaireFooter, questionnaireTable, RowOptions } from '../helpers/row.helper';
import { formatMonto } from '../helpers/monto.helper';

export function renderIngresos(data: any, color: string, opts: RowOptions): string {
  if (!data) return sectionHeader('Ingresos Netos del Declarante', color) + seccionNoCompletada();

  let html = sectionHeader('Ingresos Netos del Declarante, Pareja y/o Dependientes Económicos', color);

  // I. Remuneración mensual neta por cargo público
  // II. Otros ingresos mensuales (total)
  let mainRows = '';
  mainRows += row('I. Remuneración Mensual Neta del Declarante por Cargo Público', formatMonto(data.remuneracionMensualCargoPublico), opts);
  mainRows += row('II. Otros Ingresos Mensuales del Declarante (suma II.1 al II.4)', formatMonto(data.otrosIngresosMensualesTotal), opts);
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

  // II.4 Otros ingresos no considerados
  const otros = data.otrosIngresos;
  if (otros) {
    html += categoryTitle('II.4 Otros Ingresos No Considerados en los Anteriores (después de impuestos)', color);
    html += `<table class="table"><tbody>${row('Remuneración Total', formatMonto(otros.remuneracionTotal), opts)}</tbody></table>`;
    for (const item of otros.ingresos ?? []) {
      let r = questionnaireHeader('Tipo de Ingreso', item.tipoIngreso ?? 'Sin dato', color);
      r += row('Tipo de Ingreso (arrendamiento, regalía, sorteos, donaciones, etc.)', item.tipoIngreso, opts);
      r += row('Remuneración', formatMonto(item.remuneracion), opts);
      r += questionnaireFooter(color);
      html += questionnaireTable(r);
    }
  }

  // Totales A, B, C
  let totalsRows = '';
  totalsRows += row('A. Ingreso Mensual Neto del Declarante (I + II)', formatMonto(data.ingresoMensualNetoDeclarante), opts);
  totalsRows += row('B. Ingreso Mensual Neto de la Pareja y/o Dependientes Económicos', formatMonto(data.ingresoMensualNetoParejaDependiente), { ...opts, censored: true });
  totalsRows += row('C. Total de Ingresos Mensuales Netos (A + B)', formatMonto(data.totalIngresosMensualesNetos), opts);
  html += `<table class="table"><tbody>${totalsRows}</tbody></table>`;

  if (data.aclaracionesObservaciones) {
    html += `<table class="table"><tbody>${row('Aclaraciones / Observaciones', data.aclaracionesObservaciones, { ...opts, censored: true })}</tbody></table>`;
  }

  return html;
}

