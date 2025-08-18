import { Inject, Injectable, forwardRef } from '@nestjs/common';
import { addDays, format } from 'date-fns';
import { es } from 'date-fns/locale';
import * as puppeteer from 'puppeteer';
import * as fs from 'fs';
import * as path from 'path';
import { Types } from 'mongoose';
import { DeclaracionesService } from 'src/declaraciones/declaraciones.service';
import { UsuariosService } from 'src/usuarios/usuarios.service';
import { Usuario } from 'src/usuarios/schemas/usuario.schema';

@Injectable()
export class DocumentosService {
  constructor(
    private readonly usuarioService: UsuariosService,
  ) { }

  async generateResponsivaBuffer(usuario: Usuario, password: string): Promise<Buffer | null> {
    try {
      const browser = await puppeteer.launch({ headless: true });
      const page = await browser.newPage();
      const fechaActual = new Date();
      const fechaFormateada = format(fechaActual, 'dd/MM/yyyy');

      let htmlFilePath = '';
      htmlFilePath = path.join(__dirname, '..', '..', 'src', '_utils', 'templates', 'responsiva-inscripcion.html');
      const htmlTemplate = fs.readFileSync(htmlFilePath, 'utf-8');
      const htmlContent = htmlTemplate
        .replace('[FECHA]', fechaFormateada)
        .replace('[USUARIO]', usuario.nombre.toUpperCase())
        .replace('[NUM_EMPLEADO]', usuario.num_empleado)
        .replace('[CURP]', usuario.curp)
        .replace('[PASSWORD]', password)
      await page.setContent(htmlContent);
      const pdfBuffer = await page.pdf({ format: 'legal' });
      await browser.close();
      return pdfBuffer;
    } catch (error) {
      throw error
    }
  }
}