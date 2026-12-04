import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateRestauranteDto } from './dto/create-restaurante.dto.js';
import { Restaurante } from './entities/restaurante.entity.js';

@Injectable()
export class RestaurantesService {
  constructor(
    @InjectRepository(Restaurante)
    private readonly restaurantesRepository: Repository<Restaurante>,
  ) {}

  create(createRestauranteDto: CreateRestauranteDto) {
    return {
      message: 'Restaurante preparado para persistência no Oracle',
      dados: createRestauranteDto,
    };
  }

  findAll() {
    return this.restaurantesRepository.find({
      select: {
        id: true,
        nome: true,
      },
      order: {
        nome: 'ASC',
      },
    });
  }

  findOne(id: string) {
    return { id };
  }
}
