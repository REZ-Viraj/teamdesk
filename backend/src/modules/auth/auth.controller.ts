
import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Res,
} from '@nestjs/common';
import {
  ApiCookieAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import type { Response } from 'express';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Public } from '../../common/decorators/public.decorator';
import type { AuthUser } from '../../common/types/auth-user.type';
import { AuthService } from './auth.service';
import { clearAuthCookie, setAuthCookie } from './auth-cookie.helper';
import { CurrentUserDto } from './dto/current-user.dto';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly configService: ConfigService,
  ) { }

  @Public()
  @Post('register')
  @ApiOperation({ summary: 'Register a new user and organization' })
  @ApiResponse({
    status: 201,
    description: 'User registered successfully',
    type: CurrentUserDto,
    headers: {
      'Set-Cookie': {
        description: 'HTTP-only authentication cookie',
        schema: { type: 'string' },
      },
    },
  })
  @ApiResponse({ status: 400, description: 'Validation failed' })
  @ApiResponse({ status: 409, description: 'Email already registered' })
  async register(
    @Body() dto: RegisterDto,
    @Res({ passthrough: true }) response: Response,
  ): Promise<CurrentUserDto> {
    const result = await this.authService.register(dto);
    setAuthCookie(response, result.token, this.configService);
    return result.user;
  }

  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Log in with email and password' })
  @ApiResponse({
    status: 200,
    description: 'Login successful',
    type: CurrentUserDto,
    headers: {
      'Set-Cookie': {
        description: 'HTTP-only authentication cookie',
        schema: { type: 'string' },
      },
    },
  })
  @ApiResponse({ status: 400, description: 'Validation failed' })
  @ApiResponse({ status: 401, description: 'Invalid email or password' })
  @ApiResponse({ status: 403, description: 'Account is deactivated' })
  async login(
    @Body() dto: LoginDto,
    @Res({ passthrough: true }) response: Response,
  ): Promise<CurrentUserDto> {
    const result = await this.authService.login(dto);
    setAuthCookie(response, result.token, this.configService);
    return result.user;
  }
  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiCookieAuth()
  @ApiOperation({ summary: 'Log out and clear the authentication cookie' })
  @ApiResponse({
    status: 204,
    description: 'Logged out successfully',
    headers: {
      'Set-Cookie': {
        description: 'Authentication cookie cleared with Max-Age=0',
        schema: { type: 'string' },
      },
    },
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  logout(@Res({ passthrough: true }) response: Response): void {
    clearAuthCookie(response, this.configService);
  }

  @Get('me')
  @ApiCookieAuth()
  @ApiOperation({ summary: 'Get the currently authenticated user' })
  @ApiResponse({
    status: 200,
    description: 'Current user details',
    type: CurrentUserDto,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  getMe(@CurrentUser() user: AuthUser): Promise<CurrentUserDto> {
    return this.authService.getCurrentUser(user);
  }
}
