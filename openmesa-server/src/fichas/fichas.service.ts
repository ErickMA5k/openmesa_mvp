import { Injectable } from '@nestjs/common';
import { CreateFichaDto } from './dto/create-ficha.dto.js';
import { ListFichasQueryDto } from './dto/list-fichas-query.dto.js';

@Injectable()
export class FichasService {
  create(createFichaDto: CreateFichaDto) {
    return {
      message: 'Ficha preparada para persistência no Oracle',
      dados: createFichaDto,
    };
  }

  findAll(query: ListFichasQueryDto) {
    return {
      filtros: query,
      itens: [],
    };
  }

  findOne(id: string) {
    return { id };
  }

  remove(id: string) {
    return { removida: true, id };
  }
}
