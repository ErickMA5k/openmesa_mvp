import { Module } from '@nestjs/common';
import { RestaurantesController } from './restaurantes.controller.js';
import { RestaurantesService } from './restaurantes.service.js';

@Module({
  controllers: [RestaurantesController],
  providers: [RestaurantesService],
  exports: [RestaurantesService],
})
export class RestaurantesModule {}
