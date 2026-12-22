import { Controller, Get, Injectable, Module } from '@nestjs/common';
import { ObserveModule } from './observe.js';
import { UsuariosModule } from './usuarios/usuarios.module.js';
import { RestaurantesModule } from './restaurantes/restaurantes.module.js';
import { FichasModule } from './fichas/fichas.module.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { Restaurante } from './restaurantes/entities/restaurante.entity.js';
import { Ficha } from './fichas/entities/ficha.entity.js';
import { FichaEmissao } from './fichas/entities/ficha-emissao.entity.js';
import { FichaValeQr } from './fichas/entities/ficha-vale-qr.entity.js';
import { Usuario } from './usuarios/entities/usuario.entity.js';
import { ConvenioRegistrosModule } from './convenio-registros/convenio-registros.module.js';
import { ConvenioRegistro } from './convenio-registros/entities/convenio-registro.entity.js';
import { AuthModule } from './auth/auth.module.js';
import { Public } from './auth/auth.decorators.js';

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
  @Public()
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
      schema: process.env.DATABASE_SCHEMA ?? 'ADMIN',
      connectString: process.env.ORACLE_CONNECT_STRING,
      extra: {
        configDir: process.env.ORACLE_WALLET_LOCATION,
        walletLocation: process.env.ORACLE_WALLET_LOCATION,
        walletPassword: process.env.ORACLE_WALLET_PASSWORD,
      },
      entities: [Restaurante, Ficha, FichaEmissao, FichaValeQr, Usuario, ConvenioRegistro],
      synchronize: false,
    }),
    AuthModule,
    ObserveModule.forRoot({
      appKey: process.env.OBSERVE_APP_KEY ?? 'YOUR_APP_KEY',
      appSecret: process.env.OBSERVE_APP_SECRET ?? 'YOUR_APP_SECRET',
      serviceId: 'openmesa-server',
    }),
    UsuariosModule,
    RestaurantesModule,
    FichasModule,
    ConvenioRegistrosModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
