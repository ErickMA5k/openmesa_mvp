import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { randomUUID } from 'node:crypto';
import type { AuthenticatedUser } from '../auth/auth.decorators.js';
import { CreateConvenioRegistroDto } from './dto/create-convenio-registro.dto.js';
import { UpdateConvenioRegistroDto } from './dto/update-convenio-registro.dto.js';
import { ConvenioRegistro } from './entities/convenio-registro.entity.js';
import { Ficha } from '../fichas/entities/ficha.entity.js';

@Injectable()
export class ConvenioRegistrosService {
  constructor(
    @InjectRepository(ConvenioRegistro)
    private readonly convenioRegistrosRepository: Repository<ConvenioRegistro>,
    private readonly dataSource: DataSource,
  ) {}

  async create(dto: CreateConvenioRegistroDto, usuario: AuthenticatedUser) {
    if (!['empresa', 'admin'].includes(usuario.perfil)) {
      throw new ForbiddenException('Seu perfil não pode requisitar convênios.');
    }

    const pedido = this.convenioRegistrosRepository.create({
      id: randomUUID(),
      empresa: usuario.perfil === 'empresa' ? usuario.nome : dto.empresa.trim(),
      solicitante: usuario.perfil === 'empresa' ? usuario.usuario : null,
      restauranteId: dto.restauranteId,
      quantidade: dto.quantidade,
      dataPedido: new Date(),
      observacao: dto.observacao?.trim() || null,
      status: 'pendente',
      decididoPor: null,
      dataDecisao: null,
    });
    const salvo = await this.convenioRegistrosRepository.save(pedido);
    return this.toResponse(salvo);
  }

  async findAll(usuario: AuthenticatedUser) {
    let pedidos: ConvenioRegistro[];
    if (usuario.perfil === 'admin') {
      pedidos = await this.convenioRegistrosRepository.find({
        order: { dataPedido: 'DESC' },
      });
    } else if (usuario.perfil === 'empresa') {
      pedidos = await this.convenioRegistrosRepository.find({
        where: { solicitante: usuario.usuario },
        order: { dataPedido: 'DESC' },
      });
    } else if (usuario.perfil === 'fiscal' && usuario.restauranteId) {
      pedidos = await this.convenioRegistrosRepository.find({
        where: { restauranteId: usuario.restauranteId, status: 'aprovado' },
        order: { dataPedido: 'DESC' },
      });
    } else if (usuario.perfil === 'caixa') {
      return [];
    } else {
      throw new ForbiddenException('Seu perfil não pode consultar pedidos de convênio.');
    }
    return pedidos.map((pedido) => this.toResponse(pedido));
  }

  async findOne(id: string, usuario: AuthenticatedUser) {
    const pedido = await this.convenioRegistrosRepository.findOne({ where: { id } });
    if (!pedido) {
      throw new NotFoundException(`Pedido de convênio ${id} não encontrado.`);
    }
    this.assertCanRead(pedido, usuario);
    return this.toResponse(pedido);
  }

  async update(
    id: string,
    dto: UpdateConvenioRegistroDto,
    usuario: AuthenticatedUser,
  ) {
    return this.dataSource.transaction(async (manager) => {
      const pedidos = manager.getRepository(ConvenioRegistro);
      const fichas = manager.getRepository(Ficha);
      const pedido = await pedidos.findOne({ where: { id } });
      if (!pedido) throw new NotFoundException(`Pedido de convênio ${id} não encontrado.`);

      if (dto.empresa !== undefined) pedido.empresa = dto.empresa.trim();
      if (dto.restauranteId !== undefined) pedido.restauranteId = dto.restauranteId;
      if (dto.quantidade !== undefined) pedido.quantidade = dto.quantidade;
      if (dto.observacao !== undefined) pedido.observacao = dto.observacao.trim() || null;
      if (dto.status !== undefined) {
        pedido.status = dto.status;
        pedido.decididoPor = dto.status === 'pendente' ? null : usuario.nome;
        pedido.dataDecisao = dto.status === 'pendente' ? null : new Date();
      }

      const salvo = await pedidos.save(pedido);
      if (salvo.status === 'aprovado') {
        const fichaExistente = await fichas.findOne({ where: { pedidoId: salvo.id } });
        if (fichaExistente) {
          fichaExistente.quantidade = salvo.quantidade;
          fichaExistente.restauranteId = salvo.restauranteId;
          fichaExistente.destino = salvo.empresa;
          await fichas.save(fichaExistente);
        } else {
          await fichas.save(
            fichas.create({
              id: randomUUID(),
              tipo: 'Convênio',
              quantidade: salvo.quantidade,
              valor: 2,
              dataVenda: new Date(),
              hora: this.horaAgora(),
              restauranteId: salvo.restauranteId,
              destino: salvo.empresa,
              pedidoId: salvo.id,
            }),
          );
        }
      } else {
        await fichas.delete({ pedidoId: salvo.id });
      }
      return this.toResponse(salvo);
    });
  }

  async remove(id: string) {
    await this.dataSource.transaction(async (manager) => {
      const pedidos = manager.getRepository(ConvenioRegistro);
      const fichas = manager.getRepository(Ficha);
      const pedido = await pedidos.findOne({ where: { id } });
      if (!pedido) throw new NotFoundException(`Pedido de convênio ${id} não encontrado.`);
      await fichas.delete({ pedidoId: id });
      await pedidos.remove(pedido);
    });
    return { removido: true, id };
  }

  private assertCanRead(pedido: ConvenioRegistro, usuario: AuthenticatedUser) {
    const permitido =
      usuario.perfil === 'admin' ||
      (usuario.perfil === 'empresa' && pedido.solicitante === usuario.usuario) ||
      (usuario.perfil === 'fiscal' &&
        pedido.status === 'aprovado' &&
        pedido.restauranteId === usuario.restauranteId);
    if (!permitido) {
      throw new ForbiddenException('Não é permitido consultar este pedido.');
    }
  }

  private horaAgora() {
    return new Date().toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'America/Sao_Paulo',
    });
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

  private formatarData(data: Date | string) {
    if (data instanceof Date) {
      return data.toLocaleDateString('pt-BR', {
        timeZone: 'America/Sao_Paulo',
      });
    }

    const partes = /^(\d{4})-(\d{2})-(\d{2})$/.exec(data);
    if (!partes) {
      throw new Error(`Formato de data de convênio inválido: ${data}`);
    }

    return `${partes[3]}/${partes[2]}/${partes[1]}`;
  }
}
