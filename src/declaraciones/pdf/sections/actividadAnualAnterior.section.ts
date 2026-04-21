import { row, sectionHeader, categoryTitle, seccionNoCompletada, questionnaireHeader, questionnaireFooter, questionnaireTable, RowOptions } from '../helpers/row.helper';
import { formatMonto } from '../helpers/monto.helper';
import { formatDate } from '../helpers/row.helper';

export function renderActividadAnualAnterior(data: any, color: string, opts: RowOptions): string {
  if (opts.tipoDeclaracion === 'MODIFICACION') return '';
  if (!data) return sectionHeader('Actividad Anual Anterior', color) + seccionNoCompletada();

  let html = sectionHeader('Actividad Anual Anterior', color);

  const fueServidor = data.servidorPublicoAnioAnterior === true;

  // Pregunta inicial + fechas
  let mainRows = '';
  mainRows += row('¿Se desempeñó como Servidor Público en el Año Inmediato Anterior?', fueServidor ? 'Sí' : 'No', opts);
  if (fueServidor) {
    mainRows += row('Fecha de Inicio', formatDate(data.fechaIngreso), opts);
    mainRows += row('Fecha de Conclusión', formatDate(data.fechaConclusion), opts);
  }
  html += `<table class="table"><tbody>${mainRows}</tbody></table>`;

  // Si no fue servidor público, no hay más datos que mostrar
  if (!fueServidor) return html;

  // I y II resumen
  let resumenRows = '';
  resumenRows += row('I. Remuneración Neta del Declarante como Servidor Público en el Año Anterior', formatMonto(data.remuneracionNetaCargoPublico), opts);
  resumenRows += row('II. Otros Ingresos del Declarante en el Año Anterior (suma II.1 al II.5)', formatMonto(data.otrosIngresosTotal), opts);
  html += `<table class="table"><tbody>${resumenRows}</tbody></table>`;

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

  // II.4 Enajenación de bienes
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

  // II.5 Otros ingresos
  const otros = data.otrosIngresos;
  if (otros) {
    html += categoryTitle('II.5 Otros Ingresos No Considerados en los Anteriores (después de impuestos)', color);
    html += `<table class="table"><tbody>${row('Remuneración Total', formatMonto(otros.remuneracionTotal), opts)}</tbody></table>`;
    for (const item of otros.ingresos ?? []) {
      let r = questionnaireHeader('Tipo de Ingreso', item.tipoIngreso ?? 'Sin dato', color);
      r += row('Tipo de Ingreso (arrendamiento, regalía, sorteos, donaciones, etc.)', item.tipoIngreso, opts);
      r += row('Remuneración', formatMonto(item.remuneracion), opts);
      r += questionnaireFooter(color);
      html += questionnaireTable(r);
    }
  }

  // A, B, C
  let totals = '';
  totals += row('A. Ingreso Neto del Declarante en el Año Anterior (I + II)', formatMonto(data.ingresoNetoAnualDeclarante), opts);
  totals += row('B. Ingreso Neto de la Pareja y/o Dependientes Económicos en el Año Anterior', formatMonto(data.ingresoNetoAnualParejaDependiente), { ...opts, censored: true });
  totals += row('C. Total de Ingresos Netos en el Año Anterior (A + B)', formatMonto(data.totalIngresosNetosAnuales), opts);
  html += `<table class="table"><tbody>${totals}</tbody></table>`;

  if (data.aclaracionesObservaciones) {
    html += `<table class="table"><tbody>${row('Aclaraciones / Observaciones', data.aclaracionesObservaciones, { ...opts, censored: true })}</tbody></table>`;
  }

  return html;
}
