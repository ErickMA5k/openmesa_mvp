import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateConvenioRegistroDto } from './dto/create-convenio-registro.dto.js';
import { UpdateConvenioRegistroDto } from './dto/update-convenio-registro.dto.js';
import { ConvenioRegistro } from './entities/convenio-registro.entity.js';

@Injectable()
export class ConvenioRegistrosService {
  constructor(
    @InjectRepository(ConvenioRegistro)
    private readonly convenioRegistrosRepository: Repository<ConvenioRegistro>,
  ) {}

  create(createConvenioRegistroDto: CreateConvenioRegistroDto) {
    return 'This action adds a new convenioRegistro';
  }

  findAll() {
    return this.convenioRegistrosRepository
      .find({ order: { dataPedido: 'DESC' } })
      .then((pedidos) => pedidos.map((pedido) => this.toResponse(pedido)));
  }

  async findOne(id: string) {
    const pedido = await this.convenioRegistrosRepository.findOne({ where: { id } });
    if (!pedido) {
      throw new NotFoundException(`Pedido de convênio ${id} não encontrado.`);
    }
    return this.toResponse(pedido);
  }

  update(id: number, updateConvenioRegistroDto: UpdateConvenioRegistroDto) {
    return `This action updates a #${id} convenioRegistro`;
  }

  remove(id: number) {
    return `This action removes a #${id} convenioRegistro`;
  }

  private toResponse(pedido: ConvenioRegistro) {
    return {
      id: pedido.id,
      empresa: pedido.empresa,
      solicitante: pedido.solicitante ?? undefined,
      restaurante: pedido.restauranteId,
      quantidade: Number(pedido.quantidade),
      data: this.formatarData(pedido.dataPedido),
      observacao: pedido.observacao ?? '',
      status: pedido.status,
      decididoPor: pedido.decididoPor ?? undefined,
      dataDecisao: pedido.dataDecisao
        ? this.formatarData(pedido.dataDecisao)
        : undefined,
    };
  }

  private formatarData(data: Date) {
    return data.toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' });
  }
}
