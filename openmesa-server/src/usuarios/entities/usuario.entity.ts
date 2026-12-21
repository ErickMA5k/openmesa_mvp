export type PerfilUsuario = 'caixa' | 'fiscal' | 'empresa' | 'admin';

import { Column, Entity, PrimaryColumn, ValueTransformer } from 'typeorm';

const ativoTransformer: ValueTransformer = {
  to: (value: boolean | null | undefined) =>
    value == null ? value : value ? 1 : 0,
  from: (value: number | string | null) => Number(value) === 1,
};

@Entity({
  name: 'USUARIOS',
  schema: process.env.DATABASE_SCHEMA ?? 'ADMIN',
})
export class Usuario {
  @PrimaryColumn({ name: 'USUARIO', type: 'varchar2', length: 50 })
  usuario!: string;

  @Column({ name: 'NOME', type: 'varchar2', length: 100 })
  nome!: string;

  @Column({ name: 'SENHA_HASH', type: 'varchar2', length: 100, select: false })
  senhaHash!: string;

  @Column({ name: 'PERFIL', type: 'varchar2', length: 10 })
  perfil!: PerfilUsuario;

  @Column({
    name: 'RESTAURANTE_ID',
    type: 'varchar2',
    length: 30,
    nullable: true,
  })
  restauranteId!: string | null;

  @Column({
    name: 'ATIVO',
    type: 'number',
    precision: 1,
    scale: 0,
    default: 1,
    transformer: ativoTransformer,
  })
  ativo!: boolean;
}
