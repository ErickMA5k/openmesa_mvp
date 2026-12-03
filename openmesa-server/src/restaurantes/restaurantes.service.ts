import { Injectable } from '@nestjs/common';
import { CreateRestauranteInput } from './dto/create-restaurante.input.js';
import { UpdateRestauranteInput } from './dto/update-restaurante.input.js';

@Injectable()
export class RestaurantesService {
  create(createRestauranteInput: CreateRestauranteInput) {
    return 'This action adds a new restaurante';
  }

  findAll() {
    return `This action returns all restaurantes`;
  }

  findOne(id: number) {
    return `This action returns a #${id} restaurante`;
  }

  update(id: number, updateRestauranteInput: UpdateRestauranteInput) {
    return `This action updates a #${id} restaurante`;
  }

  remove(id: number) {
    return `This action removes a #${id} restaurante`;
  }
}
