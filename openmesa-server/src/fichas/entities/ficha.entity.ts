export type TipoFicha = 'Marmita' | 'Refeição' | 'Convênio';

import { Column, Entity, PrimaryColumn } from 'typeorm';

@Entity({
  name: 'FICHAS',
  schema: process.env.DATABASE_SCHEMA ?? 'ADMIN',
})
export class Ficha {
  @PrimaryColumn({ name: 'ID', type: 'varchar2', length: 50 })
  id!: string;

  @Column({ name: 'TIPO', type: 'varchar2', length: 20 })
  tipo!: TipoFicha;

  @Column({ name: 'QUANTIDADE', type: 'number', precision: 6, scale: 0 })
  quantidade!: number;

  @Column({ name: 'VALOR', type: 'number', precision: 10, scale: 2 })
  valor!: number;

  @Column({ name: 'LOCAL', type: 'varchar2', length: 100, nullable: true })
  local!: string | null;

  @Column({
    name: 'TOTAL',
    type: 'number',
    precision: 16,
    scale: 2,
    insert: false,
    update: false,
  })
  total!: number;

  @Column({ name: 'DATA_VENDA', type: 'date' })
  dataVenda!: Date;

  @Column({ name: 'HORA', type: 'varchar2', length: 5, nullable: true })
  hora!: string | null;

  @Column({ name: 'RESTAURANTE_ID', type: 'varchar2', length: 30 })
  restauranteId!: string;

  @Column({ name: 'DESTINO', type: 'varchar2', length: 100, nullable: true })
  destino!: string | null;

  @Column({ name: 'PEDIDO_ID', type: 'varchar2', length: 50, nullable: true })
  pedidoId!: string | null;
}
