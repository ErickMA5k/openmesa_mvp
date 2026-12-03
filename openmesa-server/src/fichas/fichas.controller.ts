import { Controller, Get, Query, Post, Body, Put, Param, Delete } from '@nestjs/common';
import { Get, Param, Query } from '@nestjs/common';
import { CreateCatDto, UpdateCatDto, ListAllEntities } from './dto.js';

@Controller ('fichas')
export class FichasController {
 @Post ()
 create(@Body() createFicha: CreateFicha) {
    return 'Framework para criação de ficha';
 }
}

@Get()
    findAll(@Query() query: ListAllEntities) {
        return 'Framework para listar todas as fichas do sistema ';
    }

@Get()
    findOne (@Param 'id') id: string {
    return 'Framework para mostrar ficha de #${id}'
}

@Delete (':id')
    remove(@Param('id') id:string) {
    return "Framework para remover ficha";
}
