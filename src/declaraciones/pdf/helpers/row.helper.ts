import { format } from 'date-fns';
import { es } from 'date-fns/locale';

export interface RowOptions {
  transparency?: boolean;
  censored?: boolean;
}

/**
 * Genera una fila de tabla label/value
 */
export function row(label: string, value: string | null | undefined, opts?: RowOptions): string {
  let displayValue: string;
  if (opts?.transparency && opts?.censored) {
    displayValue = '<div style="background-color:white;color:white;">XXXXXXXXXXXXXXXXXXXXXXXXXXXXX</div>';
  } else {
    displayValue = value ?? '<em>Sin responder</em>';
  }
  return `<tr>
    <td class="td-label">${label}</td>
    <td class="td-value">${displayValue}</td>
  </tr>`;
}

/**
 * Genera una fila de encabezado coloreada para un item de cuestionario
 */
export function questionnaireHeader(label: string, value: string, color: string): string {
  return `<tr style="background-color: ${color}; color: white;">
    <td style="padding: 3px; border: 1px solid ${color};">${label}</td>
    <td style="padding: 3px; border: 1px solid ${color};">${value}</td>
  </tr>`;
}

/**
 * Footer de cuestionario (espaciado de cierre)
 */
export function questionnaireFooter(_color: string): string {
  return '<tr><td colspan="2" style="height:4px; padding:0; border:none;"></td></tr>';
}

/**
 * Encabezado de sección principal
 */
export function sectionHeader(title: string, color: string): string {
  return `<div style="margin: 0.4cm 0 0 0;">
    <h2 style="margin: 0 0 2px 0; font-size: 12pt; font-weight: bold; background-color: white;">${title}</h2>
    <div style="width: 100%; height: 2px; background-color: ${color}; margin-bottom: 0.15cm;"></div>
  </div>`;
}

/**
 * Título de subsección con línea divisoria
 */
export function categoryTitle(title: string, color: string): string {
  return `<div style="margin: 0.3cm 0 0 0;">
    <h3 style="font-size: 10pt; font-weight: bold; margin: 0 0 2px 0; background-color: white;">${title}</h3>
    <div style="width: 100%; height: 2px; background-color: ${color}; margin-bottom: 0.15cm;"></div>
  </div>`;
}

/**
 * Texto "Ninguno (a)"
 */
export function ningunoText(): string {
  return '<p style="font-weight: bold; font-size: 11pt; margin: 4px 0;">Ninguno (a)</p>';
}

/**
 * Texto "Sección no completada"
 */
export function seccionNoCompletada(): string {
  return '<p style="font-style: italic; color: #666; margin: 4px 0;">Sección no completada</p>';
}

/**
 * Mensaje de sección completamente censurada para el PDF de transparencia.
 * Reemplaza el contenido completo de la sección.
 */
export function seccionCensurada(): string {
  return `<div style="
    border: 1px solid #ccc;
    border-radius: 3px;
    padding: 8px 12px;
    margin: 4px 0 0.3cm 0;
    background-color: #f5f5f5;
    font-style: italic;
    color: #555;
    font-size: 9pt;
  ">Los datos contenidos en esta sección no son públicos.</div>`;
}

/**
 * Comprueba si el declarante (clave 'DEC') es titular del bien.
 * Si true → el bien es público (con campos sensibles censurados).
 * Si false → los datos del registro no son públicos en transparencia.
 */
export function isTitularDeclarante(titulares: any[]): boolean {
  if (!titulares || titulares.length === 0) return false;
  return titulares.some(t => {
    const clave: string = typeof t === 'string' ? t : (t?.clave ?? '');
    return clave === 'DEC';
  });
}

/**
 * Fila de censura a nivel de ítem dentro de un cuestionario.
 * Se usa cuando un registro específico no es público en modo transparencia.
 */
export function itemCensurado(): string {
  return `<tr><td colspan="2" style="font-style: italic; color: #555; font-size: 9pt; padding: 6px 5px; background-color: #f5f5f5;">Los datos de este registro no son públicos.</td></tr>`;
}

/**
 * Formatea una fecha ISO a formato legible
 */
export function formatDate(dateStr: string | Date | null | undefined): string {
  if (!dateStr) return 'Sin dato';
  try {
    const d = typeof dateStr === 'string' ? new Date(dateStr) : dateStr;
    if (isNaN(d.getTime())) return 'Sin dato';
    return format(d, "dd 'de' MMMM 'de' yyyy", { locale: es });
  } catch {
    return 'Sin dato';
  }
}

/**
 * Obtiene valor seguro de un objeto { clave, valor } o retorna string
 */
export function catalogValue(obj: { valor?: string; clave?: string } | string | null | undefined): string {
  if (!obj) return 'Sin dato';
  if (typeof obj === 'string') return obj;
  return obj.valor ?? obj.clave ?? 'Sin dato';
}

/**
 * Wrap de tabla para items de cuestionario
 */
export function questionnaireTable(content: string): string {
  return `<table class="table" style="">${content}</table>`;
}

/**
 * Genera filas para titular(es) de bien
 */
export function titularRows(titulares: any[], opts?: RowOptions): string {
  if (!titulares || titulares.length === 0) return row('Titular', 'Sin dato', opts);
  return titulares.map((t, i) =>
    row(`Titular ${titulares.length > 1 ? (i + 1) : ''}`, catalogValue(t), opts)
  ).join('');
}

/**
 * Genera filas para transmisor(es)
 */
export function transmisorRows(transmisores: any[], opts?: RowOptions): string {
  if (!transmisores || transmisores.length === 0) return '';
  return transmisores.map((t, i) => {
    const label = transmisores.length > 1 ? `Transmisor ${i + 1}` : 'Transmisor';
    return [
      row(`${label} - Tipo persona`, t?.tipoPersona, opts),
      row(`${label} - Nombre / Razón social`, t?.nombreRazonSocial, opts),
      row(`${label} - RFC`, t?.rfc, { ...opts, censored: true }),
      row(`${label} - Relación`, catalogValue(t?.relacion), opts),
    ].join('');
  }).join('');
}

/**
 * Genera filas para tercero(s)
 */
export function terceroRows(terceros: any[], opts?: RowOptions): string {
  if (!terceros || terceros.length === 0) return '';
  return terceros.map((t, i) => {
    const label = terceros.length > 1 ? `Tercero ${i + 1}` : 'Tercero';
    return [
      row(`${label} - Tipo persona`, t?.tipoPersona, opts),
      row(`${label} - Nombre / Razón social`, t?.nombreRazonSocial, opts),
      row(`${label} - RFC`, t?.rfc, { ...opts, censored: true }),
    ].join('');
  }).join('');
}
