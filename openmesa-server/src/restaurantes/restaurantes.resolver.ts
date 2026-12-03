import { Resolver, Query, Mutation, Args, Int } from '@nestjs/graphql';
import { RestaurantesService } from './restaurantes.service.js';
import { Restaurante } from './entities/restaurante.entity.js';
import { CreateRestauranteInput } from './dto/create-restaurante.input.js';
import { UpdateRestauranteInput } from './dto/update-restaurante.input.js';

@Resolver(() => Restaurante)
export class RestaurantesResolver {
  constructor(private readonly restaurantesService: RestaurantesService) {}

  @Mutation(() => Restaurante)
  createRestaurante(@Args('createRestauranteInput') createRestauranteInput: CreateRestauranteInput) {
    return this.restaurantesService.create(createRestauranteInput);
  }

  @Query(() => [Restaurante], { name: 'restaurantes' })
  findAll() {
    return this.restaurantesService.findAll();
  }

  @Query(() => Restaurante, { name: 'restaurante' })
  findOne(@Args('id', { type: () => Int }) id: number) {
    return this.restaurantesService.findOne(id);
  }

  @Mutation(() => Restaurante)
  updateRestaurante(@Args('updateRestauranteInput') updateRestauranteInput: UpdateRestauranteInput) {
    return this.restaurantesService.update(updateRestauranteInput.id, updateRestauranteInput);
  }

  @Mutation(() => Restaurante)
  removeRestaurante(@Args('id', { type: () => Int }) id: number) {
    return this.restaurantesService.remove(id);
  }
}
