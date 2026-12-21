import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { CurrentUser, Roles, type AuthenticatedUser } from '../auth/auth.decorators.js';
import { UsuariosService } from './usuarios.service.js';
import { CreateUsuarioDto } from './dto/create-usuario.dto.js';
import { UpdateUsuarioStatusDto } from './dto/update-usuario-status.dto.js';

@Controller('usuarios')
@Roles('admin')
export class UsuariosController {
  constructor(private readonly usuariosService: UsuariosService) {}

  @Post()
  create(@Body() createUsuarioDto: CreateUsuarioDto) {
    return this.usuariosService.create(createUsuarioDto);
  }

  @Get()
  findAll() {
    return this.usuariosService.findAll();
  }

  @Get(':usuario')
  findOne(@Param('usuario') usuario: string) {
    return this.usuariosService.findOne(usuario);
  }

  @Patch(':usuario/ativo')
  updateStatus(
    @Param('usuario') usuario: string,
    @Body() updateUsuarioStatusDto: UpdateUsuarioStatusDto,
    @CurrentUser() actor: AuthenticatedUser,
  ) {
    return this.usuariosService.updateStatus(usuario, updateUsuarioStatusDto, actor);
  }
}
