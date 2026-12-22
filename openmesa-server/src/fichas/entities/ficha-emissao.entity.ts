import { Column, Entity, PrimaryColumn } from 'typeorm';

@Entity({
  name: 'FICHAS_EMISSOES',
  schema: process.env.DATABASE_SCHEMA ?? 'ADMIN',
})
export class FichaEmissao {
  @PrimaryColumn({ name: 'ID', type: 'varchar2', length: 36 })
  id!: string;

  @Column({ name: 'RESTAURANTE_ID', type: 'varchar2', length: 30 })
  restauranteId!: string;

  @Column({ name: 'TIPO', type: 'varchar2', length: 20 })
  tipo!: string;

  @Column({ name: 'QUANTIDADE', type: 'number', precision: 6, scale: 0 })
  quantidade!: number;

  @Column({ name: 'ORIGEM', type: 'varchar2', length: 10 })
  origem!: 'MANUAL' | 'QR';

  @Column({ name: 'EMITIDO_POR', type: 'varchar2', length: 50 })
  emitidoPor!: string;

  @Column({ name: 'EMITIDO_EM', type: 'date' })
  emitidoEm!: Date;
}
