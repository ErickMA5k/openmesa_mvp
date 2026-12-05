import { Body, Controller, Get, Post } from '@nestjs/common';
import { IsString, MinLength } from 'class-validator';
import { CurrentUser, Public, type AuthenticatedUser } from './auth.decorators.js';
import { AuthService } from './auth.service.js';

class LoginDto {
  @IsString()
  usuario!: string;

  @IsString()
  @MinLength(1)
  senha!: string;
}

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('login')
  login(@Body() body: LoginDto) {
    return this.authService.login(body.usuario, body.senha);
  }

  @Get('me')
  me(@CurrentUser() usuario: AuthenticatedUser) {
    return usuario;
  }
}
