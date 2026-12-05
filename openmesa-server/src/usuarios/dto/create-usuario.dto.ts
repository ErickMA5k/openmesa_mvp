import type { PerfilUsuario } from '../entities/usuario.entity.js';
import { IsIn, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class CreateUsuarioDto {
  @IsString()
  @MinLength(1)
  @MaxLength(50)
  usuario: string;

  @IsString()
  @MinLength(1)
  @MaxLength(100)
  nome: string;

  @IsString()
  @MinLength(8)
  @MaxLength(72)
  senha: string;

  @IsIn(['caixa', 'fiscal', 'empresa', 'admin'])
  perfil: PerfilUsuario;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  restauranteId?: string | null;
}
