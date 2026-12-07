import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { ConvenioRegistrosService } from './convenio-registros.service.js';
import { CreateConvenioRegistroDto } from './dto/create-convenio-registro.dto.js';
import { UpdateConvenioRegistroDto } from './dto/update-convenio-registro.dto.js';
import { CurrentUser, Roles, type AuthenticatedUser } from '../auth/auth.decorators.js';

@Controller('convenio-registros')
export class ConvenioRegistrosController {
  constructor(private readonly convenioRegistrosService: ConvenioRegistrosService) {}

  @Post()
  create(
    @Body() createConvenioRegistroDto: CreateConvenioRegistroDto,
    @CurrentUser() usuario: AuthenticatedUser,
  ) {
    return this.convenioRegistrosService.create(createConvenioRegistroDto, usuario);
  }

  @Get()
  findAll(@CurrentUser() usuario: AuthenticatedUser) {
    return this.convenioRegistrosService.findAll(usuario);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @CurrentUser() usuario: AuthenticatedUser) {
    return this.convenioRegistrosService.findOne(id, usuario);
  }

  @Patch(':id')
  @Roles('admin')
  update(
    @Param('id') id: string,
    @Body() updateConvenioRegistroDto: UpdateConvenioRegistroDto,
    @CurrentUser() usuario: AuthenticatedUser,
  ) {
    return this.convenioRegistrosService.update(id, updateConvenioRegistroDto, usuario);
  }

  @Delete(':id')
  @Roles('admin')
  remove(@Param('id') id: string) {
    return this.convenioRegistrosService.remove(id);
  }
}
