import { Body, Controller, Delete, Get, Param, Post, Query } from '@nestjs/common';
import { FichasService } from './fichas.service.js';
import { CreateFichaDto } from './dto/create-ficha.dto.js';
import { ListFichasQueryDto } from './dto/list-fichas-query.dto.js';
import { CurrentUser, Roles, type AuthenticatedUser } from '../auth/auth.decorators.js';

@Controller('fichas')
export class FichasController {
  constructor(private readonly fichasService: FichasService) {}

  @Post()
  create(
    @Body() createFichaDto: CreateFichaDto,
    @CurrentUser() usuario: AuthenticatedUser,
  ) {
    return this.fichasService.create(createFichaDto, usuario);
  }

  @Get()
  findAll(
    @Query() query: ListFichasQueryDto,
    @CurrentUser() usuario: AuthenticatedUser,
  ) {
    return this.fichasService.findAll(query, usuario);
  }

  @Get(':id')
  findOne(
    @Param('id') id: string,
    @CurrentUser() usuario: AuthenticatedUser,
  ) {
    return this.fichasService.findOne(id, usuario);
  }

  @Delete(':id')
  @Roles('fiscal', 'admin')
  remove(@Param('id') id: string, @CurrentUser() usuario: AuthenticatedUser) {
    return this.fichasService.remove(id, usuario);
  }
}
