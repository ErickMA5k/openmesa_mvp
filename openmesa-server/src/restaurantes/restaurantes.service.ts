import { Injectable } from '@nestjs/common';
import { CreateRestauranteDto } from './dto/create-restaurante.dto.js';

@Injectable()
export class RestaurantesService {
  create(createRestauranteDto: CreateRestauranteDto) {
    return {
      message: 'Restaurante preparado para persistência no Oracle',
      dados: createRestauranteDto,
    };
  }

  findAll() {
    return [];
  }

  findOne(id: string) {
    return { id };
  }
}
