import { MailerModule } from '@nestjs-modules/mailer';
import { Global, Module } from '@nestjs/common';
import { MailService } from './mail.service';
import { resolve } from 'path';
import { ConfigService, ConfigModule } from '@nestjs/config';
import { HandlebarsAdapter } from '@nestjs-modules/mailer/adapters/handlebars.adapter';
// import { InfosModule } from 'src/infos/infos.module';
@Global()
@Module({
  imports: [
    ConfigModule, // Ensure ConfigModule is imported
    MailerModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: async (configService: ConfigService) => {
        const mailHost = configService.get<string>('MAIL_HOST');
        const mailPort = configService.get<number>('MAIL_PORT', 465);
        const mailUser = configService.get<string>('MAIL_USERNAME');
        const mailPass = configService.get<string>('MAIL_PASSWORD');

        // Check if mail credentials are properly configured
        if (!mailHost || !mailUser || !mailPass) {
          console.warn(
            '⚠️ Mail configuration incomplete - some credentials missing',
          );
        }

        const mailConfig = {
          transport: {
            host: mailHost,
            port: mailPort,
            auth: {
              user: mailUser,
              pass: mailPass,
            },
            secure: mailPort === 465, // true for 465, false for other ports
            connectionTimeout: 60000, // 60 seconds timeout
            greetingTimeout: 30000, // 30 seconds greeting timeout
            socketTimeout: 60000, // 60 seconds socket timeout
            pool: false, // Disable connection pooling to avoid timeout issues
            maxConnections: 1, // Single connection
            debug: false, // Disable debug logs for production
            logger: false, // Disable logger for production
            tls: {
              // do not fail on invalid certs
              rejectUnauthorized: false,
              ciphers: 'SSLv3',
            },
            // Add retry logic
            retryDelay: 5000, // 5 seconds between retries
            maxRetries: 3,
          },
          defaults: {
            from: `"Sushi Dev" <${mailUser}>`,
          },
          template: {
            dir: resolve(__dirname, 'templates'),
            adapter: new HandlebarsAdapter(),
            options: {
              strict: false, // Make template less strict
            },
          },
        };

        return mailConfig;
      },
    }),
    // InfosModule,
  ],
  providers: [MailService],
  exports: [MailService],
})
export class MailModule {}
