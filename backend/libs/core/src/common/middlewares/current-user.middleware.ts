import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { JwtService } from '@nestjs/jwt';
import { CurrentUserService } from '../services/current-user.service';
import { getJwtAccessSecret } from '../utils/jwtSecrets';

@Injectable()
export class CurrentUserMiddleware implements NestMiddleware {
  constructor(
    // private readonly currentUserService: CurrentUserService,
    private readonly jwtService: JwtService,
  ) {}

  async use(req: Request, _res: Response, next: NextFunction) {
    try {
      const access_token = req.cookies?.access_token;

      if (access_token) {
        const payload = await this.jwtService.verifyAsync(access_token, {
          secret: getJwtAccessSecret(),
        });

        const userId = payload?.id || payload?.userId || payload?.sub;
        if (userId) {
          // Use the public method instead of directly accessing storage
          CurrentUserService.runWithUserId(userId, () => {
            next();
          });
          return; // Early return since we're calling next() in the callback
        }
      }
    } catch (error) {
      // Just continue without setting user
    }

    // No valid user found or error occurred, continue without a user context
    next();
  }
}
