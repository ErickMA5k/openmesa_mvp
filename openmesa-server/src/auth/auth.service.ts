import {
  Injectable,
  Logger,
  OnApplicationBootstrap,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import {
  createHmac,
  timingSafeEqual,
} from 'node:crypto';
import { Repository } from 'typeorm';
import { Usuario } from '../usuarios/entities/usuario.entity.js';
import { hashPassword, verifyPassword } from './password.js';

const TOKEN_LIFETIME_SECONDS = 8 * 60 * 60;

@Injectable()
export class AuthService implements OnApplicationBootstrap {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    @InjectRepository(Usuario)
    private readonly usuariosRepository: Repository<Usuario>,
    private readonly config: ConfigService,
  ) {}

  async onApplicationBootstrap() {
    const secret = this.config.get<string>('AUTH_TOKEN_SECRET');
    if (!secret || Buffer.byteLength(secret) < 32) {
      throw new Error('AUTH_TOKEN_SECRET must contain at least 32 bytes.');
    }

    if ((await this.usuariosRepository.count()) === 0) {
      const username = this.config.get<string>('INITIAL_ADMIN_USERNAME');
      const password = this.config.get<string>('INITIAL_ADMIN_PASSWORD');
      if (username && password) {
        if (password.length < 12) {
          throw new Error('INITIAL_ADMIN_PASSWORD must contain at least 12 characters.');
        }
        await this.usuariosRepository.save(
          this.usuariosRepository.create({
            usuario: username.trim().toLowerCase(),
            nome: 'Administrador',
            senhaHash: await hashPassword(password),
            perfil: 'admin',
            restauranteId: null,
            ativo: true,
          }),
        );
        this.logger.log('Created the initial administrator from environment configuration.');
      } else {
        this.logger.warn(
          'No users exist. Set INITIAL_ADMIN_USERNAME and INITIAL_ADMIN_PASSWORD once to bootstrap the first administrator.',
        );
      }
    }
  }

  async login(usuario: string, senha: string) {
    const encontrado = await this.usuariosRepository
      .createQueryBuilder('usuario')
      .addSelect('usuario.senhaHash')
      .where('usuario.usuario = :usuario', { usuario: usuario.trim().toLowerCase() })
      .getOne();

    if (
      !encontrado ||
      !encontrado.ativo ||
      !(await verifyPassword(senha, encontrado.senhaHash))
    ) {
      throw new UnauthorizedException('Usuário ou senha inválidos.');
    }

    return {
      accessToken: this.createToken(encontrado.usuario),
      usuario: this.toPublicUser(encontrado),
    };
  }

  async findActiveUser(usuario: string) {
    const encontrado = await this.usuariosRepository.findOne({
      where: { usuario, ativo: true },
    });
    if (!encontrado) {
      throw new UnauthorizedException('Sessão inválida ou usuário desativado.');
    }
    return {
      ...this.toPublicUser(encontrado),
      restauranteId: encontrado.restauranteId,
    };
  }

  verifyToken(token: string) {
    const [payload, signature, extra] = token.split('.');
    if (!payload || !signature || extra) {
      throw new UnauthorizedException('Token inválido.');
    }

    const expected = this.sign(payload);
    const receivedBuffer = Buffer.from(signature);
    const expectedBuffer = Buffer.from(expected);
    if (
      receivedBuffer.length !== expectedBuffer.length ||
      !timingSafeEqual(receivedBuffer, expectedBuffer)
    ) {
      throw new UnauthorizedException('Token inválido.');
    }

    try {
      const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
        sub?: unknown;
        exp?: unknown;
      };
      if (
        typeof decoded.sub !== 'string' ||
        typeof decoded.exp !== 'number' ||
        decoded.exp <= Math.floor(Date.now() / 1000)
      ) {
        throw new UnauthorizedException('Token expirado ou inválido.');
      }
      return decoded.sub;
    } catch (error) {
      if (error instanceof UnauthorizedException) throw error;
      throw new UnauthorizedException('Token inválido.');
    }
  }

  private createToken(usuario: string) {
    const payload = Buffer.from(
      JSON.stringify({
        sub: usuario,
        exp: Math.floor(Date.now() / 1000) + TOKEN_LIFETIME_SECONDS,
      }),
    ).toString('base64url');
    return `${payload}.${this.sign(payload)}`;
  }

  private sign(payload: string) {
    const secret = this.config.get<string>('AUTH_TOKEN_SECRET');
    if (!secret || Buffer.byteLength(secret) < 32) {
      throw new Error('AUTH_TOKEN_SECRET must contain at least 32 bytes.');
    }
    return createHmac('sha256', secret).update(payload).digest('base64url');
  }

  private toPublicUser(usuario: Usuario) {
    return {
      usuario: usuario.usuario,
      nome: usuario.nome,
      perfil: usuario.perfil,
      restauranteId: usuario.restauranteId,
      restaurante: usuario.restauranteId ?? undefined,
    };
  }
}
