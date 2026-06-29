import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from '../users/entities/user.entity';
import { PasswordChangeRequest } from './entities/auth.entity';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import { MailService } from '../mail/mail.service';
import { SignInDto } from './dto/sign-in.dto';

import type { CookieOptions, Response } from 'express';
import {
  getJwtAccessSecret,
  getJwtRefreshSecret,
} from '../common/utils/jwtSecrets';
import { Status } from '../common/types/fieldsEnum.types';
import { AuthUser, RequestUser } from '../common/types/global.types';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  cookieOptions: CookieOptions = {
    httpOnly: true,
    // secure: process.env.NODE_ENV === 'production',
    secure: process.env.NODE_ENV === 'production',
    // sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
  };

  constructor(
    @InjectRepository(User) private _userRepository: Repository<User>,
    @InjectRepository(PasswordChangeRequest)
    private passwordChangeRequestRepo: Repository<PasswordChangeRequest>,
    private jwtService: JwtService,
    private mailService: MailService,
  ) {}

  async signIn(signInDto: SignInDto, res: Response) {
    try {
      const queryBuilder = this._userRepository.createQueryBuilder('user');
      queryBuilder
        .leftJoinAndSelect('user.roles', 'role')
        .addSelect('user.password')
        .where('user.email = :email', { email: signInDto.email })
        .andWhere('user.status = :status', { status: Status.ACTIVE });

      const foundUser = await queryBuilder.getOne();

      if (!foundUser || !foundUser.password) {
        throw new BadRequestException('User name or password is incorrect');
      }

      const isPasswordValid = await bcrypt.compare(
        signInDto.password,
        foundUser.password,
      );

      if (!isPasswordValid) {
        throw new BadRequestException('User name or password is incorrect');
      }

      // Extract permissions from user's roles
      const permissions: string[] =
        foundUser.roles
          ?.filter((role) => role.isActive)
          .flatMap((role) => role.permissions || []) || [];
      const payload: RequestUser = {
        userId: foundUser.id,
        firstName: foundUser.firstName,
        middleName: foundUser.middleName,
        lastName: foundUser.lastName,
        email: foundUser.email,
        roles: foundUser.roles.map((role) => ({
          id: role.id,
          name: role.name,
          isActive: role.isActive,
        })),
        permissions,
      };

      const access_token = this.createAccessToken(payload);
      const refresh_token = this.createRefreshToken(foundUser.id);

      // Store refresh token in database (hashed for security)
      foundUser.refresh_token = await bcrypt.hash(refresh_token, 10);
      await this._userRepository.save(foundUser);

      // Set access token cookie (short-lived)
      res.cookie('access_token', access_token, {
        ...this.cookieOptions,
        maxAge: 15 * 60 * 1000, // 15 seconds for testing, change to 15 * 60 * 1000 for production
      });

      // set refresh token cookie (long-lived)
      res.cookie('refresh_token', refresh_token, {
        ...this.cookieOptions,
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      });

      return { message: 'Login successful' };
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      this.logger.error(
        `Failed to sign in: ${(error as Error)?.message}`,
        (error as Error)?.stack,
      );
      throw new InternalServerErrorException(
        'An error occurred during sign in',
      );
    }
  }

  async refresh(token: string, res: Response) {
    if (!token) {
      throw new BadRequestException('Refresh token not found');
    }

    try {
      const payload = await this.jwtService.verify(token, {
        secret: getJwtRefreshSecret(),
      });
      const user = await this._userRepository.findOne({
        where: { id: payload.sub },
      });
      if (!user) {
        throw new BadRequestException('User not found');
      }
      // Verify the refresh token matches the stored one
      if (!user.refresh_token) {
        throw new BadRequestException('No refresh token found for this user');
      }

      const isValidRefreshToken = await bcrypt.compare(
        token,
        user.refresh_token,
      );
      if (!isValidRefreshToken) {
        throw new BadRequestException('Invalid refresh token');
      }
      // Extract permissions from user's roles
      const permissions: string[] =
        user.roles
          ?.filter((role) => role.isActive)
          .flatMap((role) => role.permissions || []) || [];

      const access_payload: RequestUser = {
        userId: user.id,
        firstName: user.firstName,
        middleName: user.middleName,
        lastName: user.lastName,
        email: user.email,
        roles: user.roles.map((role) => ({
          id: role.id,
          name: role.name,
          isActive: role.isActive,
        })),
        permissions,
      };
      const newAccessToken = this.createAccessToken(access_payload);

      res.cookie('access_token', newAccessToken, {
        ...this.cookieOptions,
        maxAge: 15 * 60 * 1000,
      });

      return { message: 'Access token refreshed successfully' };
    } catch (error) {
      this.logger.error(
        `Failed to sign in: ${(error as Error)?.message}`,
        (error as Error)?.stack,
      );
      throw new BadRequestException('Invalid refresh token');
    }
  }

  async signOut(res: Response) {
    res.clearCookie('access_token', this.cookieOptions);
    res.clearCookie('refresh_token', this.cookieOptions);
    return { message: 'Logged out successfully' };
  }

  async forgetPassword(email: string) {
    try {
      const foundUser = await this._userRepository.findOneBy({ email });
      if (!foundUser) {
        await new Promise((res) => setTimeout(res, 3000));
        return {
          message: 'Mail sent successfully. Please check your inbox.',
        };
      }

      const resetToken = crypto.randomBytes(32).toString('hex');
      const hashedResetToken = crypto
        .createHash('sha256')
        .update(resetToken)
        .digest('hex');

      await this.passwordChangeRequestRepo.delete({ email });

      const passwordChangeRequest = this.passwordChangeRequestRepo.create({
        email: foundUser.email,
        hashedResetToken,
      });
      await this.passwordChangeRequestRepo.save(passwordChangeRequest);

      await this.mailService.sendResetPasswordLink(foundUser, resetToken);

      return {
        message:
          'Password reset link sent successfully. Token is valid for 5 minutes.',
        email,
      };
    } catch (error) {
      this.logger.error(
        `Failed to process forget password for ${email}: ${(error as Error)?.message}`,
        (error as Error)?.stack,
      );
      throw new InternalServerErrorException(
        'An error occurred while processing password reset request',
      );
    }
  }

  async resetPassword(password: string, providedResetToken: string) {
    try {
      const hashedResetToken = crypto
        .createHash('sha256')
        .update(providedResetToken)
        .digest('hex');

      const passwordChangeRequest =
        await this.passwordChangeRequestRepo.findOneBy({ hashedResetToken });
      if (!passwordChangeRequest) {
        throw new BadRequestException('Invalid reset token');
      }

      const resetTokenExpiration = new Date(passwordChangeRequest.createdAt);
      resetTokenExpiration.setMinutes(resetTokenExpiration.getMinutes() + 5);
      if (new Date() > resetTokenExpiration) {
        await this.passwordChangeRequestRepo.remove(passwordChangeRequest);
        throw new BadRequestException('Reset token has expired');
      }

      const user = await this._userRepository
        .createQueryBuilder('user')
        .addSelect('user.password')
        .where('user.email = :email', { email: passwordChangeRequest.email })
        .getOne();
      if (!user) {
        throw new InternalServerErrorException(
          'User not found in the database.',
        );
      }

      if (!user.password) {
        throw new InternalServerErrorException(
          'User account is missing credentials. Contact support.',
        );
      }

      const isSamePassword = await bcrypt.compare(password, user.password);
      if (isSamePassword) {
        throw new BadRequestException(
          'New password cannot be the same as the old one',
        );
      }

      const hashedPassword = await bcrypt.hash(password, 12);
      user.password = hashedPassword;
      await this._userRepository.save(user);

      await this.passwordChangeRequestRepo.remove(passwordChangeRequest);

      return { message: 'Password reset successful' };
    } catch (error) {
      if (
        error instanceof BadRequestException ||
        error instanceof InternalServerErrorException
      ) {
        throw error;
      }
      this.logger.error(
        `Failed to reset password: ${(error as Error)?.message}`,
        (error as Error)?.stack,
      );
      throw new InternalServerErrorException(
        'An error occurred while resetting password',
      );
    }
  }

  async me(token: string) {
    try {
      if (!token) {
        throw new BadRequestException('Access token not found');
      }
      const user = this.jwtService.verify(token, {
        secret: getJwtAccessSecret(),
      });
      const foundUser = await this._userRepository.findOne({
        where: { id: user.userId },
      });
      if (!foundUser) {
        throw new BadRequestException('User not found');
      }

      // Extract permissions from JWT payload
      const permissions: string[] = Array.isArray(user.permissions)
        ? user.permissions
        : [];
      return {
        data: {
          userId: foundUser.id,
          firstName: foundUser.firstName,
          middleName: foundUser.middleName,
          lastName: foundUser.lastName,
          email: foundUser.email,
          roles:
            user.roles?.map((role) => ({
              id: role.id,
              name: role.name,
              isActive: role.isActive,
            })) || [],
          permissions,
        },
      };
    } catch (error) {
      throw new BadRequestException('Invalid access token');
    }
  }

  private createAccessToken(payload: AuthUser) {
    return this.jwtService.sign(payload as AuthUser, {
      secret: getJwtAccessSecret(),
      expiresIn: '15m', // 15 seconds for testing, change to '15m' for production
    });
  }

  private createRefreshToken(userId: string) {
    const payload = { sub: userId, type: 'refresh' };
    return this.jwtService.sign(payload, {
      secret: getJwtRefreshSecret(),
      expiresIn: '7d',
    });
  }
}
