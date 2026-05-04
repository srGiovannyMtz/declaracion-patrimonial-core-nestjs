import {
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { format } from 'date-fns';
import puppeteer from 'puppeteer';
import { Usuario } from 'src/usuarios/schemas/usuario.schema';
import * as fs from 'fs';
import * as path from 'path';
import TemporaryDocument from 'src/_utils/interfaces/temporaryStorage';
import * as crypto from 'crypto';
import { Declaracion, DeclaracionDocumento } from 'src/declaraciones/schemas/declaracion.schema';
import { generateDeclarationHtml, DeclarationPdfData } from 'src/declaraciones/pdf/declaration-pdf.generator';
import * as QRCode from 'qrcode';

@Injectable()
export class DocumentosService {
  private readonly logger = new Logger(DocumentosService.name);
  private readonly temporaryDocumentTtlMs = 5 * 60 * 1000;
  private temporaryStorage: Map<string, TemporaryDocument> = new Map();
  /** Mismo archivo que `/img/...` en estáticos; en PDF se incrusta para no depender de APP_URL ni de `/api` */
  private readonly headerBannerFile = 'tlj_logotlajo_declaracion_encabezado.png';

  constructor() { }

  /**
   * Lee `public/img/tlj_logotlajo_declaracion_encabezado.png` y devuelve data URL.
   * Evita 404: con `setGlobalPrefix('api')` las estáticas viven en `/api/img/...`, no en `/img/...`.
   */
  private getHeaderBannerSrcForPdf(): string {
    const candidates = [
      path.join(process.cwd(), 'public', 'img', this.headerBannerFile),
      path.join(__dirname, '..', '..', 'public', 'img', this.headerBannerFile),
    ];
    for (const imgPath of candidates) {
      try {
        if (!fs.existsSync(imgPath)) {
          continue;
        }
        const b64 = fs.readFileSync(imgPath).toString('base64');
        return `data:image/png;base64,${b64}`;
      } catch {
        /* siguiente ruta */
      }
    }
    const base = (process.env.APP_URL || 'http://localhost:3001').replace(/\/$/, '');
    this.logger.warn(
      `Encabezado PDF: no se leyó public/img/${this.headerBannerFile} (probó: ${candidates.join(', ')}). Se usa URL /api/img.`,
    );
    return `${base}/api/img/${this.headerBannerFile}`;
  }

  /** Plantillas copiadas a `dist/_utils/templates` en build; fallback a `src` en desarrollo */
  private resolveTemplatePath(filename: string): string {
    const fromDist = path.join(__dirname, '..', '_utils', 'templates', filename);
    if (fs.existsSync(fromDist)) {
      return fromDist;
    }
    return path.join(process.cwd(), 'src', '_utils', 'templates', filename);
  }

  async generateResponsivaBuffer(usuario: Usuario, password: string): Promise<Buffer> {
    try {
      const htmlContent = await this.renderTemplate(usuario, password);
      return await this.generatePdf(htmlContent, 'legal');
    } catch (error) {
      this.logPdfError('responsiva', error);
      throw new InternalServerErrorException('Error al generar la responsiva');
    }
  }

  private logPdfError(context: string, error: unknown): void {
    if (error instanceof Error) {
      this.logger.error(`[${context}] ${error.message}`, error.stack);
    } else {
      this.logger.error(`[${context}] ${String(error)}`);
    }
  }

  private async renderTemplate(usuario: Usuario, password: string): Promise<string> {
    const htmlFilePath = this.resolveTemplatePath('responsiva-inscripcion.html');
    const imageUrl = this.getHeaderBannerSrcForPdf();
    const htmlTemplate = fs.readFileSync(htmlFilePath, 'utf-8');
    const fechaFormateada = format(new Date(), 'dd/MM/yyyy');
    const linkLogin = process.env.NEXT_URL_SERVER_WEB || 'http://localhost:3000';

    return htmlTemplate
      .replace('[FECHA]', fechaFormateada)
      .replace(/\[IMAGE_URL\]/g, imageUrl)
      .replaceAll('[LOGIN_LINK]', linkLogin)
      .replace('[USUARIO]', usuario.nombre.toUpperCase())
      .replace('[NUM_EMPLEADO]', usuario.num_empleado)
      .replace('[CURP]', usuario.curp)
      .replace('[PASSWORD]', password);
  }


  async generateAcuseDeclaracionBuffer(declaracion: DeclaracionDocumento, usuarioNombre: string, numEmpleado: string): Promise<Buffer> {
    try {
      const folio = declaracion._id.toString();
      const htmlContent = await this.renderAcuseTemplate(declaracion, usuarioNombre, folio, numEmpleado);
      return await this.generatePdf(htmlContent, 'letter');
    } catch (error) {
      this.logPdfError('acuse-declaracion', error);
      throw new InternalServerErrorException('Error al generar el acuse de declaración');
    }
  }

  private async renderAcuseTemplate(
    declaracion: Declaracion,
    usuarioNombre: string,
    folio: string,
    numEmpleado: string
  ): Promise<string> {
    const htmlFilePath = this.resolveTemplatePath('comprobante.html');
    const imageUrl = this.getHeaderBannerSrcForPdf();
    const htmlTemplate = fs.readFileSync(htmlFilePath, 'utf-8');
    const formatterMx = new Intl.DateTimeFormat('es-MX', {
      timeZone: 'America/Mexico_City',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });
    const fechaFinalizacion = declaracion.finalizedAt
      ? formatterMx.format(new Date(declaracion.finalizedAt))
      : 'N/A';
    const fechaActual = formatterMx.format(new Date());

    const tipoDeclaracion = declaracion.metadata?.tipo ?? 'N/A';
    const nombreQr = (usuarioNombre ?? '').toUpperCase();
    const qrPayload = [
      `Nombre de empleado: ${nombreQr}`,
      `Tipo de declaración: ${tipoDeclaracion}`,
      `Folio: ${folio}`,
      `Fecha terminación: ${fechaFinalizacion}`,
    ].join(' ');
    const qrDataUrl = await QRCode.toDataURL(qrPayload, {
      margin: 1,
      width: 128,
      errorCorrectionLevel: 'M',
    });

    return htmlTemplate
      .replace(/\[IMAGE_URL\]/g, imageUrl)
      .replace(/\[QR_DATA_URL\]/g, qrDataUrl)
      .replace(/\[FOLIO\]/g, folio)
      .replace(/\[FECHA_ACTUAL\]/g, fechaActual)
      .replace(/\[FECHA_FINALIZACION\]/g, fechaFinalizacion)
      .replace(/\[USUARIO\]/g, nombreQr)
      .replace(/\[TIPO_DECLARACIÓN\]/g, tipoDeclaracion)
      .replace(/\[YEAR\]/g, declaracion.year.toString())
      .replace(/\[NUM_EMPLEADO\]/g, numEmpleado ?? '')
      .replace(/\[TOKEN\]/g, crypto.randomBytes(16).toString('hex'));
  }

  private async generatePdf(htmlContent: string, formatType: 'legal' | 'letter'): Promise<Buffer> {
    const browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });

    try {
      const page = await browser.newPage();
      await page.setContent(htmlContent, { waitUntil: 'domcontentloaded' });

      const pdfBuffer = await page.pdf({
        format: formatType,
        printBackground: true,
        margin: {
          top: '0',
          right: '0',
          bottom: '0',
          left: '0',
        },
        preferCSSPageSize: true,
      });

      return pdfBuffer;
    } finally {
      await browser.close();
    }
  }

  async saveTemporaryResponsiva(usuarioId: string, buffer: Buffer): Promise<string> {
    this.cleanExpiredDocuments();
    const token = crypto.randomBytes(16).toString('hex');
    const timestamp = Date.now();

    this.temporaryStorage.set(token, {
      buffer,
      timestamp,
      usuarioId,
    });
    return token;
  }

  async getResponsivaByToken(token: string): Promise<Buffer> {
    this.cleanExpiredDocuments();
    const stored = this.temporaryStorage.get(token);
    if (!stored) {
      throw new NotFoundException('El enlace de descarga ha expirado o no es válido');
    }
    const isExpired = Date.now() - stored.timestamp > this.temporaryDocumentTtlMs;
    if (isExpired) {
      this.temporaryStorage.delete(token);
      throw new NotFoundException('El enlace de descarga ha expirado o no es válido');
    }
    this.temporaryStorage.delete(token);
    return stored.buffer;
  }

  async saveTemporaryAcuse(declaracionId: string, buffer: Buffer): Promise<string> {
    const token = crypto.randomBytes(16).toString('hex');
    const timestamp = Date.now();

    this.temporaryStorage.set(token, {
      buffer,
      timestamp,
      usuarioId: declaracionId,
    });
    return token;
  }

  private cleanExpiredDocuments(): void {
    const now = Date.now();
    let deletedCount = 0;

    for (const [token, document] of this.temporaryStorage.entries()) {
      if (now - document.timestamp > this.temporaryDocumentTtlMs) {
        this.temporaryStorage.delete(token);
        deletedCount++;
      }
    }

    if (deletedCount > 0) {
    }
  }

  async generateDeclaracionPdfBuffer(data: DeclarationPdfData, transparency: boolean = false): Promise<Buffer> {
    const htmlContent = generateDeclarationHtml(data, transparency);

    const browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });

    try {
      const page = await browser.newPage();
      await page.setContent(htmlContent, { waitUntil: 'domcontentloaded' });

      const folio = data.declaracion?.metadata?.folio || '';
      const pdfBuffer = await page.pdf({
        format: 'A4',
        landscape: true,
        printBackground: true,
        margin: {
          top: '1.5cm',
          right: '2cm',
          bottom: '1.5cm',
          left: '2cm',
        },
      });

      return pdfBuffer;
    } finally {
      await browser.close();
    }
  }
}
