import { ConfigService } from '@nestjs/config';
import { Response } from 'express';

const COOKIE_MAX_AGE = 7 * 24 * 60 * 60 * 1000;

export function setAuthCookie(
  response: Response,
  token: string,
  configService: ConfigService,
): void {
  const cookieName = configService.get<string>('COOKIE_NAME', 'teamdesk_token');

  response.cookie(cookieName, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: configService.get<string>('NODE_ENV') === 'production',
    path: '/',
    maxAge: COOKIE_MAX_AGE,
  });
}

export function clearAuthCookie(
  response: Response,
  configService: ConfigService,
): void {
  const cookieName = configService.get<string>('COOKIE_NAME', 'teamdesk_token');

  response.cookie(cookieName, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: configService.get<string>('NODE_ENV') === 'production',
    path: '/',
    maxAge: 0,
  });
}
