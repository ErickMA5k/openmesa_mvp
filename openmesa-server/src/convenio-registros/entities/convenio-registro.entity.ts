import { Column, Entity, PrimaryColumn } from 'typeorm';

export type StatusConvenio = 'pendente' | 'aprovado' | 'recusado';

@Entity({
  name: 'PEDIDOS_CONVENIO',
  schema: process.env.DATABASE_SCHEMA ?? 'ADMIN',
})
export class ConvenioRegistro {
	@PrimaryColumn({ name: 'ID', type: 'varchar2', length: 50 })
	id!: string;

	@Column({ name: 'EMPRESA', type: 'varchar2', length: 100 })
	empresa!: string;

	@Column({ name: 'SOLICITANTE', type: 'varchar2', length: 100, nullable: true })
	solicitante!: string | null;

	@Column({ name: 'RESTAURANTE_ID', type: 'varchar2', length: 30 })
	restauranteId!: string;

	@Column({ name: 'QUANTIDADE', type: 'number', precision: 6, scale: 0 })
	quantidade!: number;

	@Column({ name: 'DATA_PEDIDO', type: 'date' })
	dataPedido!: Date | string;

	@Column({ name: 'OBSERVACAO', type: 'varchar2', length: 500, nullable: true })
	observacao!: string | null;

	@Column({
		name: 'STATUS',
		type: 'varchar2',
		length: 10,
		default: 'pendente',
	})
	status!: StatusConvenio;

	@Column({ name: 'DECIDIDO_POR', type: 'varchar2', length: 100, nullable: true })
	decididoPor!: string | null;

	@Column({ name: 'DATA_DECISAO', type: 'date', nullable: true })
	dataDecisao!: Date | string | null;
}
