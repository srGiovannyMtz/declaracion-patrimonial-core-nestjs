import { row, sectionHeader, categoryTitle, seccionNoCompletada, questionnaireHeader, questionnaireFooter, questionnaireTable, RowOptions } from '../helpers/row.helper';
import { formatMonto } from '../helpers/monto.helper';
import { formatDate } from '../helpers/row.helper';

export function renderActividadAnualAnterior(data: any, color: string, opts: RowOptions): string {
  if (!data) return sectionHeader('Actividad Anual Anterior', color) + seccionNoCompletada();

  let html = sectionHeader('Actividad Anual Anterior', color);

  // Info base
  let mainRows = '';
  mainRows += row('¿Fue servidor público el año anterior?', data.servidorPublicoAnioAnterior === true ? 'Sí' : 'No', opts);
  mainRows += row('Fecha de Ingreso', formatDate(data.fechaIngreso), opts);
  mainRows += row('Fecha de Conclusión', formatDate(data.fechaConclusion), opts);
  mainRows += row('Remuneración Neta Cargo Público', formatMonto(data.remuneracionNetaCargoPublico), opts);
  mainRows += row('Otros Ingresos Total', formatMonto(data.otrosIngresosTotal), opts);
  html += `<table class="table"><tbody>${mainRows}</tbody></table>`;

  // Sub-categorías
  const renderSub = (title: string, subData: any, itemRenderer: (item: any) => string) => {
    if (!subData) return '';
    let s = categoryTitle(title, color);
    s += `<table class="table"><tbody>${row('Remuneración Total', formatMonto(subData.remuneracionTotal), opts)}</tbody></table>`;
    const items = subData.actividades ?? subData.servicios ?? subData.ingresos ?? subData.bienes ?? [];
    for (const item of items) {
      s += questionnaireTable(itemRenderer(item));
    }
    return s;
  };

  html += renderSub('Actividad Industrial, Comercial o Empresarial', data.actividadIndustrialComercialEmpresarial, (item) => {
    let r = questionnaireHeader('Nombre / Razón Social', item.nombreRazonSocial ?? 'Sin dato', color);
    r += row('Tipo de Negocio', item.tipoNegocio, opts);
    r += row('Remuneración', formatMonto(item.remuneracion), opts);
    r += questionnaireFooter(color);
    return r;
  });

  html += renderSub('Actividad Financiera', data.actividadFinanciera, (item) => {
    let r = questionnaireHeader('Tipo de Instrumento', item.tipoInstrumento?.valor ?? 'Sin dato', color);
    r += row('Remuneración', formatMonto(item.remuneracion), opts);
    r += questionnaireFooter(color);
    return r;
  });

  html += renderSub('Servicios Profesionales', data.serviciosProfesionales, (item) => {
    let r = questionnaireHeader('Tipo de Servicio', item.tipoServicio ?? 'Sin dato', color);
    r += row('Remuneración', formatMonto(item.remuneracion), opts);
    r += questionnaireFooter(color);
    return r;
  });

  html += renderSub('Enajenación de Bienes', data.enajenacionBienes, (item) => {
    let r = questionnaireHeader('Tipo de Bien Enajenado', item.tipoBienEnajenado ?? 'Sin dato', color);
    r += row('Remuneración', formatMonto(item.remuneracion), opts);
    r += questionnaireFooter(color);
    return r;
  });

  html += renderSub('Otros Ingresos', data.otrosIngresos, (item) => {
    let r = questionnaireHeader('Tipo de Ingreso', item.tipoIngreso ?? 'Sin dato', color);
    r += row('Remuneración', formatMonto(item.remuneracion), opts);
    r += questionnaireFooter(color);
    return r;
  });

  // Totales
  let totals = '';
  totals += row('Ingreso Neto Anual Declarante', formatMonto(data.ingresoNetoAnualDeclarante), opts);
  totals += row('Ingreso Neto Anual Pareja/Dependiente', formatMonto(data.ingresoNetoAnualParejaDependiente), { ...opts, censored: true });
  totals += row('Total Ingresos Netos Anuales', formatMonto(data.totalIngresosNetosAnuales), opts);
  html += `<table class="table"><tbody>${totals}</tbody></table>`;

  if (data.aclaracionesObservaciones) {
    html += `<table class="table"><tbody>${row('Aclaraciones / Observaciones', data.aclaracionesObservaciones, { ...opts, censored: true })}</tbody></table>`;
  }

  return html;
}
