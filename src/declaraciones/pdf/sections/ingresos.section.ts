import { row, sectionHeader, categoryTitle, seccionNoCompletada, questionnaireHeader, questionnaireFooter, questionnaireTable, RowOptions } from '../helpers/row.helper';
import { formatMonto } from '../helpers/monto.helper';

function renderSubCategory(
  title: string,
  subData: { remuneracionTotal?: any; actividades?: any[]; servicios?: any[]; ingresos?: any[]; bienes?: any[] } | null,
  color: string,
  opts: RowOptions,
  itemRenderer: (item: any) => string,
): string {
  if (!subData) return '';

  let html = categoryTitle(title, color);
  html += `<table class="table"><tbody>${row('Remuneración Total', formatMonto(subData.remuneracionTotal), opts)}</tbody></table>`;

  const items = subData.actividades ?? subData.servicios ?? subData.ingresos ?? subData.bienes ?? [];
  for (const item of items) {
    html += questionnaireTable(itemRenderer(item));
  }

  return html;
}

export function renderIngresos(data: any, color: string, opts: RowOptions): string {
  if (!data) return sectionHeader('Ingresos Netos del Declarante', color) + seccionNoCompletada();

  let html = sectionHeader('Ingresos Netos del Declarante', color);

  // Remuneración por cargo público
  let mainRows = '';
  mainRows += row('Remuneración Mensual Cargo Público', formatMonto(data.remuneracionMensualCargoPublico), opts);
  mainRows += row('Remuneración Anual Cargo Público', formatMonto(data.remuneracionAnualCargoPublico), opts);
  mainRows += row('Remuneración Conclusión Cargo Público', formatMonto(data.remuneracionConclusionCargoPublico), opts);
  mainRows += row('Otros Ingresos Mensuales Total', formatMonto(data.otrosIngresosMensualesTotal), opts);
  mainRows += row('Otros Ingresos Anuales Total', formatMonto(data.otrosIngresosAnualesTotal), opts);
  mainRows += row('Otros Ingresos Conclusión Total', formatMonto(data.otrosIngresosConclusionTotal), opts);
  html += `<table class="table"><tbody>${mainRows}</tbody></table>`;

  // Subcategorías
  html += renderSubCategory(
    'Actividad Industrial, Comercial o Empresarial',
    data.actividadIndustrialComercialEmpresarial,
    color, opts,
    (item) => {
      let r = questionnaireHeader('Nombre / Razón Social', item.nombreRazonSocial ?? 'Sin dato', color);
      r += row('Tipo de Negocio', item.tipoNegocio, opts);
      r += row('Remuneración', formatMonto(item.remuneracion), opts);
      r += questionnaireFooter(color);
      return r;
    },
  );

  html += renderSubCategory(
    'Actividad Financiera',
    data.actividadFinanciera,
    color, opts,
    (item) => {
      let r = questionnaireHeader('Tipo de Instrumento', item.tipoInstrumento?.valor ?? item.tipoInstrumento ?? 'Sin dato', color);
      r += row('Remuneración', formatMonto(item.remuneracion), opts);
      r += questionnaireFooter(color);
      return r;
    },
  );

  html += renderSubCategory(
    'Servicios Profesionales',
    data.serviciosProfesionales,
    color, opts,
    (item) => {
      let r = questionnaireHeader('Tipo de Servicio', item.tipoServicio ?? 'Sin dato', color);
      r += row('Remuneración', formatMonto(item.remuneracion), opts);
      r += questionnaireFooter(color);
      return r;
    },
  );

  html += renderSubCategory(
    'Enajenación de Bienes',
    data.enajenacionBienes,
    color, opts,
    (item) => {
      let r = questionnaireHeader('Tipo de Bien Enajenado', item.tipoBienEnajenado ?? 'Sin dato', color);
      r += row('Remuneración', formatMonto(item.remuneracion), opts);
      r += questionnaireFooter(color);
      return r;
    },
  );

  html += renderSubCategory(
    'Otros Ingresos',
    data.otrosIngresos,
    color, opts,
    (item) => {
      let r = questionnaireHeader('Tipo de Ingreso', item.tipoIngreso ?? 'Sin dato', color);
      r += row('Remuneración', formatMonto(item.remuneracion), opts);
      r += questionnaireFooter(color);
      return r;
    },
  );

  // Totales
  let totalsRows = '';
  totalsRows += row('Ingreso Mensual Neto Declarante', formatMonto(data.ingresoMensualNetoDeclarante), opts);
  totalsRows += row('Ingreso Anual Neto Declarante', formatMonto(data.ingresoAnualNetoDeclarante), opts);
  totalsRows += row('Ingreso Conclusión Neto Declarante', formatMonto(data.ingresoConclusionNetoDeclarante), opts);
  totalsRows += row('Ingreso Mensual Neto Pareja/Dependiente', formatMonto(data.ingresoMensualNetoParejaDependiente), { ...opts, censored: true });
  totalsRows += row('Ingreso Anual Neto Pareja/Dependiente', formatMonto(data.ingresoAnualNetoParejaDependiente), { ...opts, censored: true });
  totalsRows += row('Ingreso Conclusión Neto Pareja/Dependiente', formatMonto(data.ingresoConclusionNetoParejaDependiente), { ...opts, censored: true });
  totalsRows += row('Total Ingresos Mensuales Netos', formatMonto(data.totalIngresosMensualesNetos), opts);
  totalsRows += row('Total Ingresos Anuales Netos', formatMonto(data.totalIngresosAnualesNetos), opts);
  totalsRows += row('Total Ingresos Conclusión Netos', formatMonto(data.totalIngresosConclusionNetos), opts);
  html += `<table class="table"><tbody>${totalsRows}</tbody></table>`;

  if (data.aclaracionesObservaciones) {
    html += `<table class="table"><tbody>${row('Aclaraciones / Observaciones', data.aclaracionesObservaciones, { ...opts, censored: true })}</tbody></table>`;
  }

  return html;
}
