import { MailerService } from '@nestjs-modules/mailer';
import {
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { User } from '../users/entities/user.entity';

interface MailOptions {
  from: string;
  to: string;
  subject: string;
  text: string;
  context?: Record<string, any>; // dynamic context
}

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  constructor(
    private mailerService: MailerService,
    private readonly configService: ConfigService,
  ) {}

  async sendPasswordLink(user: User, passwordToken: string) {
    try {
      const result = await this.mailerService.sendMail({
        to: user.email,
        subject: 'Set your password',
        template: 'sendPasswordLink', // `.hbs` extension is appended automatically
        context: {
          // ✏️ filling curly brackets with content
          name:
            user.firstName +
            (user.middleName ? ` ${user.middleName}` : '') +
            ` ${user.lastName}`,
          passwordLink: `${this.configService.get('CLIENT_URL_PROD')}/set-password/${passwordToken}`,
          logo: `${this.configService.get('BACKEND_URL_PROD')}/assets/logo.png`,
        },
      });
      return { result };
    } catch (error) {
      this.logger.error(
        `Failed to send set password email: ${(error as Error)?.message}`,
        (error as Error)?.stack,
      );
      throw new InternalServerErrorException(
        `Failed to send set password email: ${(error as Error)?.message || 'Unknown error'}`,
      );
    }
  }

  async sendResetPasswordLink(user: User, resetToken: string) {
    try {
      const result = await this.mailerService.sendMail({
        to: user.email,
        subject: 'Reset your password',
        template: 'sendResetPasswordLink', // `.hbs` extension is appended automatically
        context: {
          // ✏️ filling curly brackets with content
          name:
            user.firstName +
            (user.middleName ? ` ${user.middleName}` : '') +
            ` ${user.lastName}`,
          resetLink: `${this.configService.get('CLIENT_URL_PROD')}/reset-password/${resetToken}`,
          logo: `${this.configService.get('BACKEND_URL_PROD')}/assets/logo.png`,
        },
      });
      return { result };
    } catch (error) {
      this.logger.error(
        `Failed to send reset password email: ${(error as Error)?.message}`,
        (error as Error)?.stack,
      );
      throw new InternalServerErrorException(
        `Failed to send reset password email: ${(error as Error)?.message || 'Unknown error'}`,
      );
    }
  }

  async sendAlertEmail(to: string, subject: string, body: string) {
    try {
      const result = await this.mailerService.sendMail({
        to,
        subject,
        template: 'sendAlertMessage', // `.hbs` extension is appended automatically
        context: {
          date: new Date().toLocaleDateString(),
          message: body,
          title: subject,
          preheader: 'Alert Notification',
          year: new Date().getFullYear(),
        },
      });
      return { result };
    } catch (error) {
      this.logger.error(
        `Failed to send alert email: ${(error as Error)?.message}`,
        (error as Error)?.stack,
      );
      throw new InternalServerErrorException(
        `Failed to send alert email: ${(error as Error)?.message || 'Unknown error'}`,
      );
    }
  }

  async sendDocumentAlert(to: string, subject: string, body: string) {
    try {
      const result = await this.mailerService.sendMail({
        to,
        subject,
        template: 'sendDocumentAlert', // `.hbs` extension is appended automatically
        context: {
          date: new Date().toLocaleDateString(),
          message: body,
          title: subject,
          preheader: 'Update Notification',
          year: new Date().getFullYear(),
        },
      });
      return { result };
    } catch (error) {
      this.logger.error(
        `Failed to send document alert email: ${(error as Error)?.message}`,
        (error as Error)?.stack,
      );
      throw new InternalServerErrorException(
        `Failed to send document alert email: ${(error as Error)?.message || 'Unknown error'}`,
      );
    }
  }

  async sendMail(options: MailOptions) {
    try {
      const result = await this.mailerService.sendMail({
        to: options.to,
        subject: options.subject,
        template: 'sendCompanyMessage', // `.hbs` extension is appended automatically
        context: {
          companyName: options.from,
          title: options.subject,
          date: new Date().toLocaleDateString(),
          messageBody: options.text,
          recipientName: options.to.split('@')[0],
          preheader: 'You have a new message from your company',
          year: new Date().getFullYear(),
        },
      });
      return { result };
    } catch (error) {
      this.logger.error(
        `Failed to send email: ${(error as Error)?.message}`,
        (error as Error)?.stack,
      );
      throw new InternalServerErrorException(
        `Failed to send email: ${(error as Error)?.message || 'Unknown error'}`,
      );
    }
  }

  async sendOtpMail(to: string, otpCode: string) {
    try {
      const result = await this.mailerService.sendMail({
        to,
        subject: 'Your OTP Code',
        template: 'sendOTP', // `.hbs` extension is appended automatically
        context: {
          code: otpCode,
          expiryMinutes: 1,
        },
      });
      return { result };
    } catch (error) {
      this.logger.error(
        `Failed to send OTP email: ${(error as Error)?.message}`,
        (error as Error)?.stack,
      );
      throw new InternalServerErrorException(
        `Failed to send OTP email: ${(error as Error)?.message || 'Unknown error'}`,
      );
    }
  }
}
