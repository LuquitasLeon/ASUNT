import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import nodemailer, { type Transporter } from 'nodemailer';

export interface Mail {
  to: string;
  replyTo?: string;
  subject: string;
  text: string;
}

export abstract class MailProvider {
  abstract send(mail: Mail): Promise<void>;
}

/** Envía por SMTP si está configurado; si no, solo avisa en la consola. */
@Injectable()
export class SmtpMailProvider extends MailProvider {
  private readonly logger = new Logger(SmtpMailProvider.name);
  private readonly transport: Transporter | null;
  private readonly from: string;

  constructor(config: ConfigService) {
    super();
    const url = config.get<string>('SMTP_URL');
    this.from = config.get('MAIL_FROM', 'no-responder@localhost');
    this.transport = url ? nodemailer.createTransport(url) : null;
  }

  async send(mail: Mail): Promise<void> {
    if (!this.transport) {
      this.logger.log('SMTP sin configurar: el mensaje quedó guardado en el panel y no se envió por correo');
      return;
    }
    await this.transport.sendMail({ from: this.from, ...mail });
  }
}
