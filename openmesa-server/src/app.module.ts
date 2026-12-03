import { Controller, Get, Injectable, Module } from '@nestjs/common';
import { ObserveModule } from './observe.js';
import { UsuariosModule } from './usuarios/usuarios.module.js';
import { RestaurantesModule } from './restaurantes/restaurantes.module.js';
import { FichasModule } from './fichas/fichas.module.js';

@Injectable()
class AppService {
  getHealth() {
    return { status: 'ok', service: 'openmesa-server' };
  }
}

@Controller()
class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  getHealth() {
    return this.appService.getHealth();
  }
}

@Module({
  imports: [
    ObserveModule.forRoot({
      appKey: process.env.OBSERVE_APP_KEY ?? 'YOUR_APP_KEY',
      appSecret: process.env.OBSERVE_APP_SECRET ?? 'YOUR_APP_SECRET',
      serviceId: 'openmesa-server',
    }),
    UsuariosModule,
    RestaurantesModule,
    FichasModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
