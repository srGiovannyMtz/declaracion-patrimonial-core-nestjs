import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import * as fs from 'fs';
import * as path from 'path';
import { RowOptions } from './helpers/row.helper';

// Section renderers
import { renderDatosGenerales } from './sections/datosGenerales.section';
import { renderDomicilio } from './sections/domicilio.section';
import { renderEmpleo } from './sections/empleo.section';
import { renderCurricular } from './sections/curricular.section';
import { renderExperienciaLaboral } from './sections/experienciaLaboral.section';
import { renderDatosPareja } from './sections/datosPareja.section';
import { renderDependientes } from './sections/dependientes.section';
import { renderIngresos } from './sections/ingresos.section';
import { renderActividadAnualAnterior } from './sections/actividadAnualAnterior.section';
import { renderBienesInmuebles } from './sections/bienesInmuebles.section';
import { renderVehiculos } from './sections/vehiculos.section';
import { renderBienesMuebles } from './sections/bienesMuebles.section';
import { renderInversiones } from './sections/inversiones.section';
import { renderAdeudos } from './sections/adeudos.section';
import { renderPrestamo } from './sections/prestamo.section';
import { renderParticipacion } from './sections/participacion.section';
import { renderParticipacionDecisiones } from './sections/participacionDecisiones.section';
import { renderApoyos } from './sections/apoyos.section';
import { renderRepresentaciones } from './sections/representaciones.section';
import { renderClientes } from './sections/clientes.section';
import { renderBeneficiosPrivados } from './sections/beneficiosPrivados.section';
import { renderFideicomisos } from './sections/fideicomisos.section';

export interface DeclarationPdfData {
  declaracion: any;
  usuario: any;
  declaracionId: string;
  year: number;
  createdAt: Date | string;
  finalizedAt?: Date | string | null;
  estatusDeclaracion: string;
  metadata: any;
}

/**
 * Definición de las secciones en el orden del spec
 */
const SECTIONS = [
  { key: 'datosGenerales', path: 'situacionPatrimonial', render: renderDatosGenerales },
  { key: 'domicilioDeclarante', path: 'situacionPatrimonial', render: renderDomicilio },
  { key: 'datosEmpleoCargoComision', path: 'situacionPatrimonial', render: renderEmpleo },
  { key: 'datosCurricularesDeclarante', path: 'situacionPatrimonial', render: renderCurricular },
  { key: 'experienciaLaboral', path: 'situacionPatrimonial', render: renderExperienciaLaboral },
  { key: 'datosPareja', path: 'situacionPatrimonial', render: renderDatosPareja },
  { key: 'datosDependienteEconomico', path: 'situacionPatrimonial', render: renderDependientes },
  { key: 'ingresos', path: 'situacionPatrimonial', render: renderIngresos },
  { key: 'actividadAnualAnterior', path: 'situacionPatrimonial', render: renderActividadAnualAnterior },
  { key: 'bienesInmuebles', path: 'situacionPatrimonial', render: renderBienesInmuebles },
  { key: 'vehiculos', path: 'situacionPatrimonial', render: renderVehiculos },
  { key: 'bienesMuebles', path: 'situacionPatrimonial', render: renderBienesMuebles },
  { key: 'inversiones', path: 'situacionPatrimonial', render: renderInversiones },
  { key: 'adeudos', path: 'situacionPatrimonial', render: renderAdeudos },
  { key: 'prestamoComodato', path: 'situacionPatrimonial', render: renderPrestamo },
  { key: 'participacion', path: 'interes', render: renderParticipacion },
  { key: 'participacionTomaDecisiones', path: 'interes', render: renderParticipacionDecisiones },
  { key: 'apoyos', path: 'interes', render: renderApoyos },
  { key: 'representaciones', path: 'interes', render: renderRepresentaciones },
  { key: 'clientesPrincipales', path: 'interes', render: renderClientes },
  { key: 'beneficiosPrivados', path: 'interes', render: renderBeneficiosPrivados },
  { key: 'fideicomisos', path: 'interes', render: renderFideicomisos },
];

function formatDateShort(date: Date | string | null | undefined): string {
  if (!date) return 'N/A';
  try {
    const d = typeof date === 'string' ? new Date(date) : date;
    if (isNaN(d.getTime())) return 'N/A';
    return format(d, "dd 'de' MMMM 'de' yyyy", { locale: es });
  } catch {
    return 'N/A';
  }
}

function loadImageBase64(file: string): string {
  try {
    const imgPath = path.join(process.cwd(), 'public', 'img', file);
    const ext = path.extname(file).replace('.', '').toLowerCase();
    const mime = ext === 'jpg' || ext === 'jpeg' ? 'image/jpeg' : 'image/png';
    const b64 = fs.readFileSync(imgPath).toString('base64');
    return `data:${mime};base64,${b64}`;
  } catch {
    return '';
  }
}

function loadFontFace(file: string, weight: number, style: string): string {
  try {
    const fontPath = path.join(process.cwd(), 'public', 'fonts', 'CoreRhino', file);
    const b64 = fs.readFileSync(fontPath).toString('base64');
    const fmt = file.endsWith('.otf') ? 'opentype' : 'truetype';
    return `@font-face { font-family: 'CoreRhino'; src: url('data:font/${fmt};base64,${b64}') format('${fmt}'); font-weight: ${weight}; font-style: ${style}; }`;
  } catch {
    return '';
  }
}

function getBaseStyles(baseUrl: string): string {
  const fontFaces = [
    loadFontFace('S-Core - CoreRhino25Thin.otf',          100, 'normal'),
    loadFontFace('S-Core - CoreRhino25Thin-Italic.otf',   100, 'italic'),
    loadFontFace('S-Core - CoreRhino35Light.otf',         300, 'normal'),
    loadFontFace('S-Core - CoreRhino35Light-Italic.otf',  300, 'italic'),
    loadFontFace('core-rhino-regular.ttf',                400, 'normal'),
    loadFontFace('S-Core - CoreRhino45Regular-Italic.otf',400, 'italic'),
    loadFontFace('S-Core - CoreRhino55Medium.otf',        500, 'normal'),
    loadFontFace('S-Core - CoreRhino55Medium-Italic.otf', 500, 'italic'),
    loadFontFace('CoreRhino65Bold.ttf',                   700, 'normal'),
    loadFontFace('S-Core - CoreRhino65Bold-Italic.otf',   700, 'italic'),
    loadFontFace('S-Core - CoreRhino75Heavy.otf',         800, 'normal'),
    loadFontFace('S-Core - CoreRhino75Heavy-Italic.otf',  800, 'italic'),
    loadFontFace('S-Core - CoreRhino85Black.otf',         900, 'normal'),
    loadFontFace('S-Core - CoreRhino85Black-Italic.otf',  900, 'italic'),
  ].join('\n');

  return `
    ${fontFaces}
    html { -webkit-print-color-adjust: exact; }
    body { font-family: 'CoreRhino', sans-serif; margin: 0; padding: 0; font-size: 10pt; }
    @page { size: A4 landscape; margin: 0.6cm 2cm 1.5cm 2cm; }
    .table { width: 100%; border-collapse: collapse; background-color: transparent; border: none; }
    .td-label { width: 50%; text-align: left; padding: 4px 6px; font-weight: bold; font-size: 9pt; border: none; }
    .td-value { width: 50%; text-align: left; padding: 4px 6px; font-size: 9pt; border: none; }
    .q-table { border: 1px solid #e2e8f0; border-radius: 3px; margin-bottom: 0.2cm; overflow: hidden; }
    h1 { margin: 0.5cm 0 0.0 0; }
    h2 { margin: 0; }
    .header-table { width: 100%; border-collapse: collapse; margin-bottom: 0.5cm; }
    .header-table td { padding: 5px 8px; font-size: 9pt; }
    .header-img { max-height: 60px; }
    .badge { display: inline-block; padding: 2px 8px; border-radius: 3px; font-size: 8pt; font-weight: bold; color: white; }
    .badge-concluida { background-color: #22c55e; }
    .badge-abierta { background-color: #f59e0b; }
  `;
}

/**
 * Genera el HTML completo del PDF de declaración patrimonial
 */
export function generateDeclarationHtml(data: DeclarationPdfData, transparency: boolean = false): string {
  const { declaracion, usuario, declaracionId, year, createdAt, finalizedAt, estatusDeclaracion, metadata } = data;

  const baseUrl = process.env.APP_URL || 'http://localhost:3001';
  const logoOicSrc = loadImageBase64('TLJ_LogoOIC_1022x441.png');
  const declaracionPatrimonialSrc = loadImageBase64('TLJ_DeclaracionPatrimonial.png');

  const tipoDeclaracion = (metadata?.tipo ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase();
  const opts: RowOptions = { transparency, tipoDeclaracion };

  const badgeClass = estatusDeclaracion === 'CONCLUIDA' ? 'badge-concluida' : 'badge-abierta';
  const formatoLabel = metadata?.declaracionCompleta ? 'Completa' : 'Simplificada';

  // Datos del usuario
  const usuarioNombre = usuario?.nombre ?? 'N/A';
  const usuarioNombramiento = usuario?.nombramiento ?? 'N/A';
  const numEmpleado = usuario?.num_empleado ?? 'N/A';
  const dependencia = usuario?.dependencia ?? metadata?.institucion ?? 'N/A';

  // Header del documento
  const documentHeader = `
    <div style="position: absolute; top: 0; left: 0; right: 0; z-index: 2; pointer-events: none;">
      <div style="display: flex; justify-content: space-between; align-items: flex-start; width: 100%;">
        <img src="${logoOicSrc}" style="width: 6cm; height: 3cm; object-fit: contain; display: block;" />
        <img src="${declaracionPatrimonialSrc}" style="width: 6cm; height: 3cm; object-fit: contain; display: block;" />
      </div>
    </div>
    <h1 style="text-align: center; font-size: 14pt; margin: 2.3cm 0 0.3cm 0;">
      Declaración ${metadata?.tipo ?? ''}
    </h1>
    <table class="header-table">
      <tr>
        <td><strong>Folio:</strong> ${declaracionId}</td>
        <td><strong>Fecha de Creación:</strong> ${formatDateShort(createdAt)}</td>
      </tr>
      <tr>
        <td><strong>Nombramiento:</strong> ${usuarioNombramiento}</td>
      </tr>
    </table>
  `;

  // Render de secciones
  let sectionsHtml = '';
  for (let i = 0; i < SECTIONS.length; i++) {
    const section = SECTIONS[i];
    const color = '#ef8903';
    const sectionData = declaracion?.declaracion?.[section.path]?.[section.key] ?? null;
    sectionsHtml += section.render(sectionData, color, opts);
  }

  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <style>${getBaseStyles(baseUrl)}</style>
</head>
<body>
  ${documentHeader}
  ${sectionsHtml}
</body>
</html>`;
}
