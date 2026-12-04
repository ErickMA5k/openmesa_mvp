import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateFichaDto } from './dto/create-ficha.dto.js';
import { ListFichasQueryDto } from './dto/list-fichas-query.dto.js';
import { Ficha } from './entities/ficha.entity.js';

@Injectable()
export class FichasService {
  constructor(
    @InjectRepository(Ficha)
    private readonly fichasRepository: Repository<Ficha>,
  ) {}

  create(createFichaDto: CreateFichaDto) {
    return {
      message: 'Ficha preparada para persistência no Oracle',
      dados: createFichaDto,
    };
  }

  async findAll(query: ListFichasQueryDto) {
    const queryBuilder = this.fichasRepository
      .createQueryBuilder('ficha')
      .orderBy('ficha.dataVenda', 'DESC')
      .addOrderBy('ficha.hora', 'DESC');

    if (query.tipo) {
      queryBuilder.andWhere('ficha.tipo = :tipo', { tipo: query.tipo });
    }

    if (query.restauranteId) {
      queryBuilder.andWhere('ficha.restauranteId = :restauranteId', {
        restauranteId: query.restauranteId,
      });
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

  async findOne(id: string) {
    const ficha = await this.fichasRepository.findOne({ where: { id } });
    if (!ficha) {
      throw new NotFoundException(`Ficha ${id} não encontrada.`);
    }
    return this.toResponse(ficha);
  }

  remove(id: string) {
    return { removida: true, id };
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
      total: Number(ficha.total),
      data: ficha.dataVenda,
      hora: ficha.hora ?? '',
      local: 'Não informado',
      restaurante: ficha.restauranteId,
      destino: ficha.destino ?? undefined,
      pedidoId: ficha.pedidoId ?? undefined,
    };
  }
}
