import type { TipoFicha } from '../entities/ficha.entity.js';
import { IsIn, IsOptional, IsString } from 'class-validator';

export class ListFichasQueryDto {
  @IsOptional()
  @IsIn(['hoje', '7dias', 'mes', 'tudo', 'datas'])
  periodo?: 'hoje' | '7dias' | 'mes' | 'tudo' | 'datas';

  @IsOptional()
  @IsString()
  de?: string;

  @IsOptional()
  @IsString()
  ate?: string;

  @IsOptional()
  @IsIn(['Marmita', 'Refeição', 'Convênio'])
  tipo?: TipoFicha;

  @IsOptional()
  @IsString()
  restauranteId?: string;
}
