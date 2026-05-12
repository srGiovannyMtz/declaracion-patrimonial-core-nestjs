import { Injectable } from '@nestjs/common';
import { MailerService } from '@nestjs-modules/mailer';

export interface AcuseDeclaracionMailContext {
  correoPersonal: string;
  nombre: string;
  folio: string;
  tipoDeclaracion: string;
  year: number;
  numEmpleado: string;
  fechaFinalizacion: string;
  pdfBuffer: Buffer;
}

@Injectable()
export class MailsService {
  constructor(private readonly mailerService: MailerService) { }

  async sendMailResetPassword(correo: string, link: string) {
    this.mailerService.sendMail({
      to: correo,
      from: 'no-contestar@tlajomulco.gob.mx',
      subject: 'RESTABLECER CONTRASEÑA DECLARACIÓN DE PATRIMONIAL',
      template: 'reset-password',
      context: {
        link,
      },
    })
  }

  async sendAcuseDeclaracion(ctx: AcuseDeclaracionMailContext): Promise<void> {
    await this.mailerService.sendMail({
      to: ctx.correoPersonal,
      from: 'no-contestar@tlajomulco.gob.mx',
      subject: `Acuse de Declaración Patrimonial ${ctx.tipoDeclaracion} ${ctx.year}`,
      template: 'acuse-declaracion',
      context: {
        nombre: ctx.nombre,
        folio: ctx.folio,
        tipoDeclaracion: ctx.tipoDeclaracion,
        year: ctx.year,
        numEmpleado: ctx.numEmpleado,
        fechaFinalizacion: ctx.fechaFinalizacion,
      },
      attachments: [
        {
          filename: `acuse-declaracion-${ctx.folio}.pdf`,
          content: ctx.pdfBuffer,
          contentType: 'application/pdf',
        },
      ],
    });
  }
}
