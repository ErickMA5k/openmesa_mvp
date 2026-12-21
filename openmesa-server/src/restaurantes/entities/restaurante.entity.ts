import { Column, Entity, PrimaryColumn } from 'typeorm';

@Entity({
  name: 'RESTAURANTES',
  schema: process.env.DATABASE_SCHEMA ?? 'ADMIN',
})
export class Restaurante {
  @PrimaryColumn({ name: 'ID', type: 'varchar2', length: 30 })
  id!: string;

  @Column({ name: 'NOME', type: 'varchar2', length: 100 })
  nome!: string;
}
