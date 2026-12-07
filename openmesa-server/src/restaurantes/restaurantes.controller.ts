import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { Roles } from '../auth/auth.decorators.js';
import { RestaurantesService } from './restaurantes.service.js';
import { CreateRestauranteDto } from './dto/create-restaurante.dto.js';

@Controller('restaurantes')
export class RestaurantesController {
  constructor(private readonly restaurantesService: RestaurantesService) {}

  @Post()
  @Roles('admin')
  create(@Body() createRestauranteDto: CreateRestauranteDto) {
    return this.restaurantesService.create(createRestauranteDto);
  }

  @Get()
  findAll() {
    return this.restaurantesService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.restaurantesService.findOne(id);
  }
}
