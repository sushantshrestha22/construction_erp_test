import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Otp } from './entities/otp.entity';
import { Repository } from 'typeorm';
import { SendOtpDto, VerifyOtpDto } from './dto/otp.dto';
import { MailService } from '../mail/mail.service';

@Injectable()
export class OtpService {
  private readonly logger = new Logger(OtpService.name);
  constructor(
    @InjectRepository(Otp)
    private readonly otpRepository: Repository<Otp>,
    private readonly mailService: MailService,
  ) {}

  private generateCode(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  async generateOtp(sendOtpDto: SendOtpDto): Promise<{ message: string }> {
    try {
      await this.otpRepository.update(
        { email: sendOtpDto.email, isUsed: false },
        { isUsed: true },
      );

      const code = this.generateCode();
      // OTP valid for 1 minute
      const expiresAt = new Date(Date.now() + 60 * 1000);

      const otp = this.otpRepository.create({
        email: sendOtpDto.email,
        code,
        expiresAt,
      });
      await this.otpRepository.save(otp);
      await this.mailService.sendOtpMail(sendOtpDto.email, code);

      return {
        message: 'OTP sent successfully',
      };
    } catch (error) {
      this.logger.error(
        `Failed to create OTP: ${(error as Error)?.message}`,
        (error as Error)?.stack,
      );
      throw error;
    }
  }

  // Verify OTP
  async verifyOtp(verifyOtpDto: VerifyOtpDto): Promise<boolean> {
    const otp = await this.otpRepository.findOne({
      where: {
        email: verifyOtpDto.email,
        code: verifyOtpDto.code,
        isUsed: false,
      },
      order: { createdAt: 'DESC' },
    });

    if (!otp) {
      throw new BadRequestException('Invalid OTP');
    }

    if (new Date() > otp.expiresAt) {
      throw new BadRequestException('OTP has expired');
    }

    // Mark as used
    otp.isUsed = true;
    await this.otpRepository.save(otp);

    return true;
  }
}
