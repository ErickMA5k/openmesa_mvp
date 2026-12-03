import { Module } from '@nestjs/common';
import { RestaurantesService } from './restaurantes.service.js';
import { RestaurantesResolver } from './restaurantes.resolver.js';

@Module({
  providers: [RestaurantesResolver, RestaurantesService],
})
export class RestaurantesModule {}
