import type { TipoFicha } from '../entities/ficha.entity.js';
import {
  IsIn,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateFichaDto {
  @IsIn(['Marmita', 'Refeição', 'Convênio'])
  tipo: TipoFicha;

  @IsInt()
  @Min(1)
  @Max(999999)
  quantidade: number;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(99999999.99)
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
  @Matches(/^\d{2}\/\d{2}\/\d{4}$/)
  data?: string;

  @IsOptional()
  @IsString()
  @Matches(/^\d{2}:\d{2}$/)
  hora?: string;

}
