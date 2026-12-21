import type { TipoFicha } from '../entities/ficha.entity.js';
import { IsIn, IsInt, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';

export class CreateFichaDto {
  @IsIn(['Marmita', 'Refeição'])
  tipo!: TipoFicha;

  @IsInt()
  @Min(1)
  @Max(999999)
  quantidade!: number;

  @IsOptional()
  @Min(0)
  valor?: number;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  restauranteId?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  local?: string;

  @IsOptional()
  @IsString()
  data?: string;

  @IsOptional()
  @IsString()
  @MaxLength(5)
  hora?: string;
}
