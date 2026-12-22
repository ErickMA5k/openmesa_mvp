import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FichasController } from './fichas.controller.js';
import { FichasService } from './fichas.service.js';
import { Ficha } from './entities/ficha.entity.js';
import { FichaEmissao } from './entities/ficha-emissao.entity.js';
import { FichaValeQr } from './entities/ficha-vale-qr.entity.js';
import { Restaurante } from '../restaurantes/entities/restaurante.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([Ficha, FichaEmissao, FichaValeQr, Restaurante])],
  controllers: [FichasController],
  providers: [FichasService],
  exports: [FichasService],
})
export class FichasModule {}
