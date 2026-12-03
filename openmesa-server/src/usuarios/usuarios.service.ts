import { Injectable } from '@nestjs/common';
import { CreateUsuarioInput } from './dto/create-usuario.input.js';
import { UpdateUsuarioInput } from './dto/update-usuario.input.js';

@Injectable()
export class UsuariosService {
  create(createUsuarioInput: CreateUsuarioInput) {
    return 'This action adds a new usuario';
  }

  findAll() {
    return `This action returns all usuarios`;
  }

  findOne(id: number) {
    return `This action returns a #${id} usuario`;
  }

  update(id: number, updateUsuarioInput: UpdateUsuarioInput) {
    return `This action updates a #${id} usuario`;
  }

  remove(id: number) {
    return `This action removes a #${id} usuario`;
  }
}
