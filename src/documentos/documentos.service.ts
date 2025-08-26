import { forwardRef, Inject, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { format } from 'date-fns';
import puppeteer from 'puppeteer';
import { Usuario } from 'src/usuarios/schemas/usuario.schema';
import { UsuariosService } from 'src/usuarios/usuarios.service';
import * as fs from 'fs';
import * as path from 'path';
import TemporaryDocument from 'src/_utils/interfaces/temporaryStorage';
import * as crypto from 'crypto';

@Injectable()
export class DocumentosService {
  private temporaryStorage: Map<string, TemporaryDocument> = new Map();
  constructor() { }

  async generateResponsivaBuffer(usuario: Usuario, password: string): Promise<Buffer> {
    try {
      const htmlContent = await this.renderTemplate(usuario, password);
      return await this.generatePdf(htmlContent);
    } catch (error) {
      throw new InternalServerErrorException('Error al generar el documento');
    }
  }

  private async renderTemplate(usuario: Usuario, password: string): Promise<string> {
    const htmlFilePath = path.join(
      __dirname,
      '..',
      '..',
      'src',
      '_utils',
      'templates',
      'responsiva-inscripcion.html'
    );
    const baseUrl = process.env.APP_URL || 'http://localhost:3001';
    const imageUrl = `${baseUrl}/img/tlj_logotlajo_declaracion_encabezado.png`;
    const htmlTemplate = fs.readFileSync(htmlFilePath, 'utf-8');
    const fechaFormateada = format(new Date(), 'dd/MM/yyyy');

    return htmlTemplate
      .replace('[FECHA]', fechaFormateada)
      .replace('[IMAGE_URL]', imageUrl) 
      .replace('[USUARIO]', usuario.nombre.toUpperCase())
      .replace('[NUM_EMPLEADO]', usuario.num_empleado)
      .replace('[CURP]', usuario.curp)
      .replace('[PASSWORD]', password);
  }

  private async generatePdf(htmlContent: string): Promise<Buffer> {
    const browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });

    try {
      const page = await browser.newPage();
      await page.setContent(htmlContent);

      const pdfBuffer = await page.pdf({
        format: 'legal',
        printBackground: true,
        margin: {
          top: '0',  
          right: '0',
          bottom: '0',
          left: '0'
        },
        preferCSSPageSize: true
      });

      return pdfBuffer;
    } finally {
      await browser.close();
    }
  }

  async saveTemporaryResponsiva(usuarioId: string, buffer: Buffer): Promise<string> {
    const token = crypto.randomBytes(16).toString('hex');
    const timestamp = Date.now();

    this.temporaryStorage.set(token, {
      buffer,
      timestamp,
      usuarioId
    });
    return token;
  }

  async getResponsivaByToken(token: string): Promise<Buffer> {
    const stored = this.temporaryStorage.get(token);
    if (!stored) {
      throw new NotFoundException('El enlace de descarga ha expirado o no es válido');
    }
    this.temporaryStorage.delete(token);
    return stored.buffer;
  }

  private cleanExpiredDocuments(): void {
    const now = Date.now();
    const oneHour = 3600000;
    let deletedCount = 0;

    for (const [token, document] of this.temporaryStorage.entries()) {
      if (now - document.timestamp > oneHour) {
        this.temporaryStorage.delete(token);
        deletedCount++;
      }
    }

    if (deletedCount > 0) {
    }
  }

}
