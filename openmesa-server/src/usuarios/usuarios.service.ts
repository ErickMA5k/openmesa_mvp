import { Injectable } from '@nestjs/common';
import { CreateUsuarioDto } from './dto/create-usuario.dto.js';
import { UpdateUsuarioStatusDto } from './dto/update-usuario-status.dto.js';

@Injectable()
export class UsuariosService {
  create(createUsuarioDto: CreateUsuarioDto) {
    const { senha: _senha, ...dadosPublicos } = createUsuarioDto;
    return {
      message: 'Usuário preparado para persistência no Oracle',
      dados: dadosPublicos,
    };
  }

  findAll() {
    return [];
  }

  findOne(usuario: string) {
    return { usuario };
  }

  updateStatus(usuario: string, updateUsuarioStatusDto: UpdateUsuarioStatusDto) {
    return {
      usuario,
      ativo: updateUsuarioStatusDto.ativo,
    };
  }
}
