import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { ConvenioRegistrosService } from './convenio-registros.service.js';
import { CreateConvenioRegistroDto } from './dto/create-convenio-registro.dto.js';
import { UpdateConvenioRegistroDto } from './dto/update-convenio-registro.dto.js';

@Controller('convenio-registros')
export class ConvenioRegistrosController {
  constructor(private readonly convenioRegistrosService: ConvenioRegistrosService) {}

  @Post()
  create(@Body() createConvenioRegistroDto: CreateConvenioRegistroDto) {
    return this.convenioRegistrosService.create(createConvenioRegistroDto);
  }

  @Get()
  findAll() {
    return this.convenioRegistrosService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.convenioRegistrosService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateConvenioRegistroDto: UpdateConvenioRegistroDto) {
    return this.convenioRegistrosService.update(+id, updateConvenioRegistroDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.convenioRegistrosService.remove(+id);
  }
}
