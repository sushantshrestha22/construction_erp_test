import {
  Post,
  Body,
  HttpCode,
  HttpStatus,
  Res,
  BadRequestException,
  Get,
} from '@nestjs/common';
import { AuthService } from './auth.service';

import { Throttle } from '@nestjs/throttler';
import { ApiOperation } from '@nestjs/swagger';
import { SignInDto } from './dto/sign-in.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { PasswordChangeRequestDto } from './dto/change-password.dto';
import type { Response } from 'express';
import { Public } from '../common/decorators/setPublicRoute.decorator';
import { LogAudit } from '../common/interceptors/auditLog.interceptor';
import { Cookies } from '../common/decorators/cookies.decorator';
import { ApiClient, ApiController } from '../common/decorators/api-controller.decorator';

@ApiController(ApiClient.WEB, 'auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @HttpCode(HttpStatus.OK)
  @Post('login')
  @Public()
  @LogAudit('ATTEMPT_LOGIN')
  @Throttle({ default: { limit: 1, ttl: 2000 } })
  @ApiOperation({
    description:
      'Login with email and password. Returns access and refresh tokens.',
    summary: 'Login with email and password.',
  })
  async signIn(
    @Body() signInDto: SignInDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    return await this.authService.signIn(signInDto, res);
  }

  @Public()
  @Post('refresh')
  @LogAudit('REFRESH_TOKEN')
  @Throttle({ default: { limit: 5, ttl: 60000 } }) // Allow 5 refresh attempts per minute
  @ApiOperation({
    description: 'Refresh access token using the refresh token cookie.',
    summary: 'Refresh access token',
  })
  async refresh(
    @Cookies('refresh_token') token: string,
    @Res({ passthrough: true }) res: Response,
  ) {
    return this.authService.refresh(token, res);
  }

  @Public()
  @Post('logout')
  @LogAudit('LOGOUT')
  @ApiOperation({
    description: 'Logout user by clearing auth cookies',
    summary: 'Logout',
  })
  async signOut(@Res({ passthrough: true }) res: Response) {
    return this.authService.signOut(res);
  }

  @Public()
  @Post('forgetPassword')
  @LogAudit('FORGOT_PASSWORD')
  @ApiOperation({
    description: 'Send reset token to email',
    summary: 'Forget Password',
  })
  async forgetPassword(@Body() { email }: PasswordChangeRequestDto) {
    return this.authService.forgetPassword(email);
  }

  @Public()
  @Post('resetPassword')
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @LogAudit('RESET_PASSWORD')
  @ApiOperation({
    description: 'Set new password using the token from the email',
    summary: 'Reset Password',
  })
  async resetPassword(
    @Body() { password, confirmPassword, token }: ResetPasswordDto,
  ) {
    if (password !== confirmPassword) {
      throw new BadRequestException('Passwords do not match');
    }
    return this.authService.resetPassword(password, token);
  }

  @Public()
  @Get('/me')
  @ApiOperation({
    description: 'Get current user info based on access token',
    summary: 'Get Current User',
  })
  async me(@Cookies('access_token') token: string) {
    return this.authService.me(token);
  }
}
