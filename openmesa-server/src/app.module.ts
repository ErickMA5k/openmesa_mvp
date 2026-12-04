import { Controller, Get, Injectable, Module } from '@nestjs/common';
import { ObserveModule } from './observe.js';
import { UsuariosModule } from './usuarios/usuarios.module.js';
import { RestaurantesModule } from './restaurantes/restaurantes.module.js';
import { FichasModule } from './fichas/fichas.module.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';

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
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRoot({
      type: 'oracle',
      username: process.env.DATABASE_USER,
      password: process.env.DATABASE_PASSWORD,
      connectString: process.env.ORACLE_CONNECT_STRING,
      extra: {
        configDir: process.env.ORACLE_WALLET_LOCATION,
        walletLocation: process.env.ORACLE_WALLET_LOCATION,
        walletPassword: process.env.ORACLE_WALLET_PASSWORD,
      },
      synchronize: false,
    }),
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
