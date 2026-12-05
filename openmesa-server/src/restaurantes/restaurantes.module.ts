import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RestaurantesController } from './restaurantes.controller.js';
import { RestaurantesService } from './restaurantes.service.js';
import { Restaurante } from './entities/restaurante.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([Restaurante])],
  controllers: [RestaurantesController],
  providers: [RestaurantesService],
  exports: [RestaurantesService],
})
export class RestaurantesModule {}
