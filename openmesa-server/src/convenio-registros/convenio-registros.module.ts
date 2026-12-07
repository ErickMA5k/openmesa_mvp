import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConvenioRegistrosService } from './convenio-registros.service.js';
import { ConvenioRegistrosController } from './convenio-registros.controller.js';
import { ConvenioRegistro } from './entities/convenio-registro.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([ConvenioRegistro])],
  controllers: [ConvenioRegistrosController],
  providers: [ConvenioRegistrosService],
})
export class ConvenioRegistrosModule {}
