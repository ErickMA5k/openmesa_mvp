import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateUsuarioDto } from './dto/create-usuario.dto.js';
import { UpdateUsuarioStatusDto } from './dto/update-usuario-status.dto.js';
import { Usuario } from './entities/usuario.entity.js';
import { hashPassword } from '../auth/password.js';
import type { AuthenticatedUser } from '../auth/auth.decorators.js';

@Injectable()
export class UsuariosService {
  constructor(
    @InjectRepository(Usuario)
    private readonly usuariosRepository: Repository<Usuario>,
  ) {}

  create(createUsuarioDto: CreateUsuarioDto) {
    return this.createUsuario(createUsuarioDto);
  }

  private async createUsuario(createUsuarioDto: CreateUsuarioDto) {
    const username = createUsuarioDto.usuario.trim().toLowerCase();
    if (await this.usuariosRepository.findOne({ where: { usuario: username } })) {
      throw new ConflictException('Este usuário já está cadastrado.');
    }
    if (createUsuarioDto.perfil !== 'empresa' && !createUsuarioDto.restauranteId) {
      throw new ConflictException('Selecione um restaurante para este perfil.');
    }
    if (createUsuarioDto.perfil === 'empresa' && createUsuarioDto.restauranteId) {
      throw new ConflictException('Usuário de empresa não deve ser associado a um restaurante.');
    }

    const usuario = await this.usuariosRepository.save(
      this.usuariosRepository.create({
        usuario: username,
        nome: createUsuarioDto.nome.trim(),
        senhaHash: await hashPassword(createUsuarioDto.senha),
        perfil: createUsuarioDto.perfil,
        restauranteId: createUsuarioDto.restauranteId ?? null,
        ativo: true,
      }),
    );
    return this.toPublicUser(usuario);
  }

  async findAll() {
    const usuarios = await this.usuariosRepository.find({
      select: {
        usuario: true,
        nome: true,
        perfil: true,
        restauranteId: true,
        ativo: true,
      },
      order: {
        usuario: 'ASC',
      },
    });
    return usuarios.map((usuario) => this.toPublicUser(usuario));
  }

  async findOne(usuario: string) {
    const encontrado = await this.usuariosRepository.findOne({
      select: {
        usuario: true,
        nome: true,
        perfil: true,
        restauranteId: true,
        ativo: true,
      },
      where: { usuario },
    });
    if (!encontrado) {
      throw new NotFoundException(`Usuário ${usuario} não encontrado.`);
    }
    return this.toPublicUser(encontrado);
  }

  async updateStatus(
    username: string,
    updateUsuarioStatusDto: UpdateUsuarioStatusDto,
    actor: AuthenticatedUser,
  ) {
    const usuario = await this.usuariosRepository.findOne({ where: { usuario: username } });
    if (!usuario) throw new NotFoundException(`Usuário ${username} não encontrado.`);
    if (usuario.perfil === 'admin' || actor.usuario === usuario.usuario) {
      throw new ForbiddenException('Não é permitido desativar este usuário.');
    }
    usuario.ativo = updateUsuarioStatusDto.ativo;
    await this.usuariosRepository.save(usuario);
    return { usuario: usuario.usuario, ativo: usuario.ativo };
  }

  private toPublicUser(usuario: Usuario) {
    return {
      usuario: usuario.usuario,
      nome: usuario.nome,
      perfil: usuario.perfil,
      restaurante: usuario.restauranteId ?? undefined,
      ativo: usuario.ativo,
    };
  }
}
