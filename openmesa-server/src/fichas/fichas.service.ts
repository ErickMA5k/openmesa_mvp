import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { randomUUID } from 'node:crypto';
import { Repository } from 'typeorm';
import type { AuthenticatedUser } from '../auth/auth.decorators.js';
import { CreateFichaDto } from './dto/create-ficha.dto.js';
import { ListFichasQueryDto } from './dto/list-fichas-query.dto.js';
import { Ficha } from './entities/ficha.entity.js';

@Injectable()
export class FichasService {
  constructor(
    @InjectRepository(Ficha)
    private readonly fichasRepository: Repository<Ficha>,
  ) {}

  async create(createFichaDto: CreateFichaDto, usuario: AuthenticatedUser) {
    if (!['caixa', 'fiscal'].includes(usuario.perfil)) {
      throw new ForbiddenException('Seu perfil não pode registrar fichas.');
    }
    if (createFichaDto.tipo === 'Convênio') {
      throw new ForbiddenException('Fichas de convênio são geradas pela decisão do pedido.');
    }
    if (!usuario.restauranteId) {
      throw new ForbiddenException('Seu usuário não está associado a um restaurante.');
    }
    if (
      createFichaDto.restauranteId &&
      createFichaDto.restauranteId !== usuario.restauranteId
    ) {
      throw new ForbiddenException('Não é permitido registrar fichas para outro restaurante.');
    }

    const dataVenda = createFichaDto.data
      ? this.parseData(createFichaDto.data)
      : new Date();
    const ficha = this.fichasRepository.create({
      id: randomUUID(),
      tipo: createFichaDto.tipo,
      quantidade: createFichaDto.quantidade,
      valor: createFichaDto.valor ?? 2,
      local: createFichaDto.local?.trim() || null,
      dataVenda,
      hora: createFichaDto.hora ?? this.horaAgora(),
      restauranteId: usuario.restauranteId,
      destino: null,
      pedidoId: null,
    });
    await this.fichasRepository.save(ficha);
    const salva = await this.fichasRepository.findOne({ where: { id: ficha.id } });
    if (!salva) throw new NotFoundException('A ficha foi gravada, mas não pôde ser consultada.');
    return this.toResponse(salva);
  }

  async findAll(query: ListFichasQueryDto, usuario: AuthenticatedUser) {
    if (usuario.perfil === 'empresa') {
      throw new ForbiddenException('Seu perfil não pode consultar fichas.');
    }
    const queryBuilder = this.fichasRepository
      .createQueryBuilder('ficha')
      .orderBy('ficha.dataVenda', 'DESC')
      .addOrderBy('ficha.hora', 'DESC');

    if (usuario.perfil !== 'admin') {
      if (!usuario.restauranteId) {
        throw new ForbiddenException('Seu usuário não está associado a um restaurante.');
      }
      if (query.restauranteId && query.restauranteId !== usuario.restauranteId) {
        throw new ForbiddenException('Não é permitido consultar outro restaurante.');
      }
      queryBuilder.andWhere('ficha.restauranteId = :restauranteId', {
        restauranteId: usuario.restauranteId,
      });
    } else if (query.restauranteId) {
      queryBuilder.andWhere('ficha.restauranteId = :restauranteId', {
        restauranteId: query.restauranteId,
      });
    }

    if (query.tipo) {
      queryBuilder.andWhere('ficha.tipo = :tipo', { tipo: query.tipo });
    }

    const intervalo = this.obterIntervalo(query);
    if (intervalo.inicio) {
      queryBuilder.andWhere(
        "ficha.dataVenda >= TO_DATE(:dataInicio, 'YYYY-MM-DD')",
        { dataInicio: intervalo.inicio },
      );
    }
    if (intervalo.fimExclusivo) {
      queryBuilder.andWhere(
        "ficha.dataVenda < TO_DATE(:dataFim, 'YYYY-MM-DD')",
        { dataFim: intervalo.fimExclusivo },
      );
    }

    const fichas = await queryBuilder.getMany();
    return fichas.map((ficha) => this.toResponse(ficha));
  }

  async findOne(id: string, usuario: AuthenticatedUser) {
    const ficha = await this.fichasRepository.findOne({ where: { id } });
    if (!ficha) {
      throw new NotFoundException(`Ficha ${id} não encontrada.`);
    }
    if (
      usuario.perfil === 'empresa' ||
      (usuario.perfil !== 'admin' && ficha.restauranteId !== usuario.restauranteId)
    ) {
      throw new ForbiddenException('Não é permitido consultar esta ficha.');
    }
    return this.toResponse(ficha);
  }

  async remove(id: string, usuario: AuthenticatedUser) {
    const ficha = await this.fichasRepository.findOne({ where: { id } });
    if (!ficha) throw new NotFoundException(`Ficha ${id} não encontrada.`);
    if (
      usuario.perfil !== 'admin' &&
      (usuario.perfil !== 'fiscal' || ficha.restauranteId !== usuario.restauranteId)
    ) {
      throw new ForbiddenException('Não é permitido remover esta ficha.');
    }
    await this.fichasRepository.remove(ficha);
    return { removida: true, id };
  }

  private parseData(data: string) {
    const [, dia, mes, ano] = data.match(/^(\d{2})\/(\d{2})\/(\d{4})$/) ?? [];
    if (!dia || !mes || !ano) throw new BadRequestException('Data de ficha inválida.');
    const parsed = new Date(Date.UTC(Number(ano), Number(mes) - 1, Number(dia)));
    if (
      parsed.getUTCFullYear() !== Number(ano) ||
      parsed.getUTCMonth() !== Number(mes) - 1 ||
      parsed.getUTCDate() !== Number(dia)
    ) {
      throw new BadRequestException('Data de ficha inválida.');
    }
    return parsed;
  }

  private horaAgora() {
    return new Date().toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'America/Sao_Paulo',
    });
  }

  private obterIntervalo(query: ListFichasQueryDto) {
    const hoje = this.dataHojeEmSaoPaulo();
    let inicio: string | undefined;
    let fimExclusivo: string | undefined;

    if (query.periodo === 'hoje') {
      inicio = hoje;
      fimExclusivo = this.adicionarDias(hoje, 1);
    } else if (query.periodo === '7dias') {
      inicio = this.adicionarDias(hoje, -6);
      fimExclusivo = this.adicionarDias(hoje, 1);
    } else if (query.periodo === 'mes') {
      inicio = `${hoje.slice(0, 7)}-01`;
      fimExclusivo = this.adicionarMeses(inicio, 1);
    }

    if (query.periodo === 'datas' || query.de || query.ate) {
      inicio = query.de ? this.normalizarData(query.de) : undefined;
      fimExclusivo = query.ate
        ? this.adicionarDias(this.normalizarData(query.ate), 1)
        : undefined;
      if (inicio && fimExclusivo && inicio >= fimExclusivo) {
        throw new BadRequestException('A data inicial deve ser anterior ou igual à final.');
      }
    }

    return { inicio, fimExclusivo };
  }

  private normalizarData(valor: string) {
    const iso = valor.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    const brasileira = valor.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
    const partes = iso
      ? [iso[1], iso[2], iso[3]]
      : brasileira
        ? [brasileira[3], brasileira[2], brasileira[1]]
        : null;

    if (!partes) {
      throw new BadRequestException(`Data inválida: ${valor}. Use YYYY-MM-DD ou DD/MM/YYYY.`);
    }

    const data = new Date(Date.UTC(Number(partes[0]), Number(partes[1]) - 1, Number(partes[2])));
    if (
      data.getUTCFullYear() !== Number(partes[0]) ||
      data.getUTCMonth() !== Number(partes[1]) - 1 ||
      data.getUTCDate() !== Number(partes[2])
    ) {
      throw new BadRequestException(`Data inválida: ${valor}.`);
    }

    return `${partes[0]}-${partes[1]}-${partes[2]}`;
  }

  private dataHojeEmSaoPaulo() {
    const partes = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/Sao_Paulo',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(new Date());
    const valores = Object.fromEntries(partes.map(({ type, value }) => [type, value]));
    return `${valores.year}-${valores.month}-${valores.day}`;
  }

  private adicionarDias(data: string, dias: number) {
    const resultado = new Date(`${data}T00:00:00.000Z`);
    resultado.setUTCDate(resultado.getUTCDate() + dias);
    return resultado.toISOString().slice(0, 10);
  }

  private adicionarMeses(data: string, meses: number) {
    const resultado = new Date(`${data}T00:00:00.000Z`);
    resultado.setUTCMonth(resultado.getUTCMonth() + meses);
    return resultado.toISOString().slice(0, 10);
  }

  private toResponse(ficha: Ficha) {
    return {
      id: ficha.id,
      tipo: ficha.tipo,
      quantidade: Number(ficha.quantidade),
      valor: Number(ficha.valor),
      total: ficha.total == null
        ? Number(ficha.quantidade) * Number(ficha.valor)
        : Number(ficha.total),
      data: ficha.dataVenda,
      hora: ficha.hora ?? '',
      local: ficha.local ?? 'Não informado',
      restaurante: ficha.restauranteId,
      destino: ficha.destino ?? undefined,
      pedidoId: ficha.pedidoId ?? undefined,
    };
  }
}
