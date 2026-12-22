import { Column, Entity, PrimaryColumn } from 'typeorm';
import type { TipoFicha } from './ficha.entity.js';

@Entity({
  name: 'FICHAS_VALES_QR',
  schema: process.env.DATABASE_SCHEMA ?? 'ADMIN',
})
export class FichaValeQr {
  @PrimaryColumn({ name: 'ID', type: 'varchar2', length: 36 })
  id!: string;

  @Column({ name: 'TOKEN_HASH', type: 'varchar2', length: 64, unique: true })
  tokenHash!: string;

  @Column({ name: 'RESTAURANTE_ID', type: 'varchar2', length: 30 })
  restauranteId!: string;

  @Column({ name: 'TIPO', type: 'varchar2', length: 20 })
  tipo!: TipoFicha;

  @Column({ name: 'VALOR', type: 'number', precision: 10, scale: 2 })
  valor!: number;

  @Column({ name: 'EMITIDO_POR', type: 'varchar2', length: 50 })
  emitidoPor!: string;

  @Column({ name: 'EMITIDO_EM', type: 'date' })
  emitidoEm!: Date;

  @Column({ name: 'EXPIRA_EM', type: 'date' })
  expiraEm!: Date;

  @Column({ name: 'RESGATADO_POR', type: 'varchar2', length: 50, nullable: true })
  resgatadoPor!: string | null;

  @Column({ name: 'RESGATADO_EM', type: 'date', nullable: true })
  resgatadoEm!: Date | null;

  @Column({ name: 'FICHA_ID', type: 'varchar2', length: 50, nullable: true, unique: true })
  fichaId!: string | null;
}
