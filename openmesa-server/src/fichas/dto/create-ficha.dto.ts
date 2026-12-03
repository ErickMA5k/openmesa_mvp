import type { TipoFicha } from '../entities/ficha.entity.js';

export class CreateFichaDto {
  tipo: TipoFicha;
  quantidade: number;
  valor?: number;
  restauranteId?: string;
  local?: string;
  destino?: string;
  pedidoId?: string;
}
