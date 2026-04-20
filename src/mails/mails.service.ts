import { Injectable } from '@nestjs/common';
import { MailerService } from '@nestjs-modules/mailer';

@Injectable()
export class MailsService {
  constructor(private readonly mailerService: MailerService) { }

  async sendMailResetPassword(correo: string, link: string) {
    this.mailerService.sendMail({
      to: correo,
      from: 'sadelgado@tlajomulco.gob.mx',
      subject: 'RESTABLECER CONTRASEÑA DECLARACIÓN DE PATRIMONIAL',
      template: 'reset-password',
      context: {
        link,
      },
    })
  }
}
