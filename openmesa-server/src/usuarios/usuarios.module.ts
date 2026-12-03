import { Module } from '@nestjs/common';
import { UsuariosService } from './usuarios.service.js';
import { UsuariosResolver } from './usuarios.resolver.js';

@Module({
  providers: [UsuariosResolver, UsuariosService],
})
export class UsuariosModule {}
