import { Injectable, NotFoundException } from '@nestjs/common';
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
    return this.restaurantesRepository.save(
      this.restaurantesRepository.create(createRestauranteDto),
    );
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

  async findOne(id: string) {
    const restaurante = await this.restaurantesRepository.findOne({ where: { id } });
    if (!restaurante) {
      throw new NotFoundException(`Restaurante ${id} não encontrado.`);
    }
    return restaurante;
  }
}
