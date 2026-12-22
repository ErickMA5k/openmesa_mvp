import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, EntityManager, Repository } from 'typeorm';
import { CreateFichaDto } from './dto/create-ficha.dto.js';
import { IssueFichasQrDto } from './dto/issue-fichas-qr.dto.js';
import { ListFichasQueryDto } from './dto/list-fichas-query.dto.js';
import { RedeemFichaQrDto } from './dto/redeem-ficha-qr.dto.js';
import { Ficha } from './entities/ficha.entity.js';
import { FichaEmissao } from './entities/ficha-emissao.entity.js';
import { FichaValeQr } from './entities/ficha-vale-qr.entity.js';
import type { AuthenticatedUser } from '../auth/auth.decorators.js';
import { Restaurante } from '../restaurantes/entities/restaurante.entity.js';
import { FICHA_LIMITS, MAX_QR_BATCH_SIZE } from './ficha-limits.js';

@Injectable()
export class FichasService {
  constructor(
    @InjectRepository(Ficha)
    private readonly fichasRepository: Repository<Ficha>,
    private readonly dataSource: DataSource,
  ) {}

  async create(createFichaDto: CreateFichaDto, usuario: AuthenticatedUser) {
    if (usuario.perfil !== 'fiscal') {
      throw new ForbiddenException('Seu perfil não pode registrar fichas.');
    }
    if (!usuario.restauranteId) {
      throw new ForbiddenException('Seu usuário não está associado a um restaurante.');
    }

    const agora = new Date();
    return this.dataSource.transaction(async (manager) => {
      const { regras } = await this.registrarEmissao(
        manager,
        usuario,
        createFichaDto.tipo,
        createFichaDto.quantidade,
        'MANUAL',
        agora,
      );
      const fichas = manager.getRepository(Ficha);
      const ficha = fichas.create({
        id: randomUUID(),
        tipo: createFichaDto.tipo,
        quantidade: createFichaDto.quantidade,
        valor: regras.unitValue,
        local: createFichaDto.local?.trim() || null,
        dataVenda: agora,
        hora: this.horaAgora(agora),
        restauranteId: usuario.restauranteId!,
        destino: null,
        pedidoId: null,
      });
      await fichas.save(ficha);
      const salva = await fichas.findOne({ where: { id: ficha.id } });
      if (!salva) {
        throw new NotFoundException('A ficha foi gravada, mas não pôde ser consultada.');
      }
      return this.toResponse(salva);
    });
  }

  async emitirValesQr(dto: IssueFichasQrDto, usuario: AuthenticatedUser) {
    if (usuario.perfil !== 'caixa') {
      throw new ForbiddenException('Somente o Caixa pode emitir vales QR.');
    }
    if (!usuario.restauranteId) {
      throw new ForbiddenException('Seu usuário não está associado a um restaurante.');
    }
    if (dto.quantidade > MAX_QR_BATCH_SIZE) {
      throw new BadRequestException(
        `Cada lote pode conter no máximo ${MAX_QR_BATCH_SIZE} vales.`,
      );
    }

    const agora = new Date();
    const janela = this.janelaDoDia(agora);
    return this.dataSource.transaction(async (manager) => {
      const { regras } = await this.registrarEmissao(
        manager,
        usuario,
        dto.tipo,
        dto.quantidade,
        'QR',
        agora,
      );
      const vales = manager.getRepository(FichaValeQr);
      const gerados = Array.from({ length: dto.quantidade }, () => {
        const token = `om1_${randomBytes(32).toString('base64url')}`;
        return {
          token,
          vale: vales.create({
            id: randomUUID(),
            tokenHash: this.hashToken(token),
            restauranteId: usuario.restauranteId!,
            tipo: dto.tipo,
            valor: regras.unitValue,
            emitidoPor: usuario.usuario,
            emitidoEm: agora,
            expiraEm: new Date(`${janela.proximoDia}T00:00:00-03:00`),
            resgatadoPor: null,
            resgatadoEm: null,
            fichaId: null,
          }),
        };
      });
      await vales.save(gerados.map(({ vale }) => vale));
      return {
        restaurante: usuario.restauranteId,
        tipo: dto.tipo,
        quantidade: dto.quantidade,
        valorUnitario: regras.unitValue,
        expiraEm: `${janela.proximoDia}T00:00:00-03:00`,
        vales: gerados.map(({ token }) => token),
      };
    });
  }

  async resgatarValeQr(dto: RedeemFichaQrDto, usuario: AuthenticatedUser) {
    if (usuario.perfil !== 'fiscal') {
      throw new ForbiddenException('Somente o Fiscal pode validar vales QR.');
    }
    if (!usuario.restauranteId) {
      throw new ForbiddenException('Seu usuário não está associado a um restaurante.');
    }

    const agora = new Date();
    return this.dataSource.transaction(async (manager) => {
      const vales = manager.getRepository(FichaValeQr);
      const vale = await vales
        .createQueryBuilder('vale')
        .setLock('pessimistic_write')
        .where('vale.tokenHash = :tokenHash', { tokenHash: this.hashToken(dto.token) })
        .getOne();
      if (!vale) {
        throw new NotFoundException('Vale inválido, expirado ou já utilizado.');
      }
      if (vale.restauranteId !== usuario.restauranteId) {
        throw new ForbiddenException('Este vale pertence a outro restaurante.');
      }
      if (vale.fichaId || vale.resgatadoEm) {
        throw new ConflictException('Este vale já foi utilizado.');
      }
      const expiraEm = this.dataDoOracle(vale.expiraEm);
      if (expiraEm <= this.dataHojeEmSaoPaulo()) {
        throw new ConflictException('Este vale expirou ao fim do dia em que foi emitido.');
      }

      const fichas = manager.getRepository(Ficha);
      const ficha = fichas.create({
        id: randomUUID(),
        tipo: vale.tipo,
        quantidade: 1,
        valor: Number(vale.valor),
        local: null,
        dataVenda: agora,
        hora: this.horaAgora(agora),
        restauranteId: vale.restauranteId,
        destino: null,
        pedidoId: null,
      });
      await fichas.save(ficha);
      vale.resgatadoPor = usuario.usuario;
      vale.resgatadoEm = agora;
      vale.fichaId = ficha.id;
      await vales.save(vale);

      const salva = await fichas.findOne({ where: { id: ficha.id } });
      if (!salva) {
        throw new NotFoundException('A ficha foi gravada, mas não pôde ser consultada.');
      }
      return this.toResponse(salva);
    });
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
    }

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
    if (usuario.perfil !== 'admin' && ficha.restauranteId !== usuario.restauranteId) {
      throw new ForbiddenException('Não é permitido remover esta ficha.');
    }
    await this.fichasRepository.remove(ficha);
    return { removida: true, id };
  }

  private horaAgora(data = new Date()) {
    return data.toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'America/Sao_Paulo',
    });
  }

  private async registrarEmissao(
    manager: EntityManager,
    usuario: AuthenticatedUser,
    tipo: string,
    quantidade: number,
    origem: 'MANUAL' | 'QR',
    emitidoEm: Date,
  ) {
    const restauranteId = usuario.restauranteId;
    if (!restauranteId) {
      throw new ForbiddenException('Seu usuário não está associado a um restaurante.');
    }
    const regras = FICHA_LIMITS[restauranteId as keyof typeof FICHA_LIMITS];
    if (!regras) {
      throw new ForbiddenException('Este restaurante não possui limites configurados.');
    }

    const restaurantes = manager.getRepository(Restaurante);
    const restaurante = await restaurantes
      .createQueryBuilder('restaurante')
      .setLock('pessimistic_write')
      .where('restaurante.id = :restauranteId', { restauranteId })
      .getOne();
    if (!restaurante) {
      throw new NotFoundException('Restaurante não encontrado.');
    }

    const janela = this.janelaDoDia(emitidoEm);
    const emissao = await manager
      .getRepository(FichaEmissao)
      .createQueryBuilder('emissao')
      .select('NVL(SUM(emissao.quantidade), 0)', 'TOTAL')
      .where('emissao.restauranteId = :restauranteId', { restauranteId })
      .andWhere(
        "emissao.emitidoEm >= TO_DATE(:inicio, 'YYYY-MM-DD')",
        { inicio: janela.hoje },
      )
      .andWhere(
        "emissao.emitidoEm < TO_DATE(:fim, 'YYYY-MM-DD')",
        { fim: janela.proximoDia },
      )
      .getRawOne<{ TOTAL?: number | string; total?: number | string }>();
    const jaEmitidas = Number(emissao?.TOTAL ?? emissao?.total ?? 0);
    if (jaEmitidas + quantidade > regras.dailyLimit) {
      const restantes = Math.max(0, regras.dailyLimit - jaEmitidas);
      throw new ConflictException(
        `Limite diário atingido. Restam ${restantes} fichas para este restaurante hoje.`,
      );
    }

    await manager.getRepository(FichaEmissao).save(
      manager.getRepository(FichaEmissao).create({
        id: randomUUID(),
        restauranteId,
        tipo,
        quantidade,
        origem,
        emitidoPor: usuario.usuario,
        emitidoEm,
      }),
    );
    return { regras, janela };
  }

  private janelaDoDia(data: Date) {
    const hoje = this.dataHojeEmSaoPaulo(data);
    return {
      hoje,
      proximoDia: this.adicionarDias(hoje, 1),
    };
  }

  private hashToken(token: string) {
    return createHash('sha256').update(token).digest('hex');
  }

  private dataDoOracle(data: Date | string) {
    if (typeof data === 'string') {
      const iso = /^(\d{4}-\d{2}-\d{2})/.exec(data)?.[1];
      if (iso) return iso;
    }
    if (data instanceof Date && !Number.isNaN(data.getTime())) {
      return this.dataHojeEmSaoPaulo(data);
    }
    throw new Error('Data de expiração do vale em formato inválido.');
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

  private dataHojeEmSaoPaulo(data = new Date()) {
    const partes = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/Sao_Paulo',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(data);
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
