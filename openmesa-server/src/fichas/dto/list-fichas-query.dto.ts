import type { TipoFicha } from '../entities/ficha.entity.js';

export class ListFichasQueryDto {
  periodo?: 'hoje' | '7dias' | 'mes' | 'tudo' | 'datas';
  de?: string;
  ate?: string;
  tipo?: TipoFicha;
  restauranteId?: string;
}
