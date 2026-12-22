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
  @IsString()
  @MaxLength(100)
  local?: string;
}
