import { Body, Controller, Delete, Get, Param, Post, Query } from '@nestjs/common';
import { FichasService } from './fichas.service.js';
import { CreateFichaDto } from './dto/create-ficha.dto.js';
import { ListFichasQueryDto } from './dto/list-fichas-query.dto.js';

@Controller('fichas')
export class FichasController {
  constructor(private readonly fichasService: FichasService) {}

  @Post()
  create(@Body() createFichaDto: CreateFichaDto) {
    return this.fichasService.create(createFichaDto);
  }

  @Get()
  findAll(@Query() query: ListFichasQueryDto) {
    return this.fichasService.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.fichasService.findOne(id);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.fichasService.remove(id);
  }
}
