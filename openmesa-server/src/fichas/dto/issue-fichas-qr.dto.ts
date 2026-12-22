import { IsIn, IsInt, Max, Min } from 'class-validator';
import type { TipoFicha } from '../entities/ficha.entity.js';

export class IssueFichasQrDto {
  @IsIn(['Marmita', 'Refeição'])
  tipo!: TipoFicha;

  @IsInt()
  @Min(1)
  @Max(100)
  quantidade!: number;
}
