import { createParamDecorator, ExecutionContext, SetMetadata } from '@nestjs/common';
import type { Request } from 'express';
import type { PerfilUsuario } from '../usuarios/entities/usuario.entity.js';

export interface AuthenticatedUser {
  usuario: string;
  nome: string;
  perfil: PerfilUsuario;
  restauranteId: string | null;
  restaurante?: string;
}

type AuthenticatedRequest = Request & { user: AuthenticatedUser };

export const IS_PUBLIC = 'isPublic';
export const REQUIRED_ROLES = 'requiredRoles';

export const Public = () => SetMetadata(IS_PUBLIC, true);
export const Roles = (...roles: PerfilUsuario[]) => SetMetadata(REQUIRED_ROLES, roles);

export const CurrentUser = createParamDecorator(
  (_data: unknown, context: ExecutionContext): AuthenticatedUser =>
    context.switchToHttp().getRequest<AuthenticatedRequest>().user,
);
