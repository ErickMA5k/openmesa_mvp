import { PartialType } from '@nestjs/mapped-types';
import { IsIn } from 'class-validator';
import { CreateConvenioRegistroDto } from './create-convenio-registro.dto.js';

export class UpdateConvenioRegistroDto extends PartialType(CreateConvenioRegistroDto) {
  @IsIn(['pendente', 'aprovado', 'recusado'])
  status?: 'pendente' | 'aprovado' | 'recusado';
}
