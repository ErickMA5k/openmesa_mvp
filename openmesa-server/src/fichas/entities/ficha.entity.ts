export type TipoFicha = 'Marmita' | 'Refeição' | 'Convênio';

export class Ficha {
  id: string;
  tipo: TipoFicha;
  quantidade: number;
  valor: number;
  total: number;
  dataVenda: Date;
  hora: string | null;
  restauranteId: string;
  destino: string | null;
  pedidoId: string | null;
}
