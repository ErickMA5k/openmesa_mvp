import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateUsuarioDto } from './dto/create-usuario.dto.js';
import { UpdateUsuarioStatusDto } from './dto/update-usuario-status.dto.js';
import { Usuario } from './entities/usuario.entity.js';

@Injectable()
export class UsuariosService {
  constructor(
    @InjectRepository(Usuario)
    private readonly usuariosRepository: Repository<Usuario>,
  ) {}

  create(createUsuarioDto: CreateUsuarioDto) {
    const { senha: _senha, ...dadosPublicos } = createUsuarioDto;
    return {
      message: 'Usuário preparado para persistência no Oracle',
      dados: dadosPublicos,
    };
  }

  findAll() {
    return this.usuariosRepository.find({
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
    return encontrado;
  }

  updateStatus(usuario: string, updateUsuarioStatusDto: UpdateUsuarioStatusDto) {
    return {
      usuario,
      ativo: updateUsuarioStatusDto.ativo,
    };
  }
}
