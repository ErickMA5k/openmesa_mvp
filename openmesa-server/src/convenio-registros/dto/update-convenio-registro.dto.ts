import { PartialType } from '@nestjs/mapped-types';
import { IsIn, IsOptional } from 'class-validator';
import { CreateConvenioRegistroDto } from './create-convenio-registro.dto.js';

export class UpdateConvenioRegistroDto extends PartialType(CreateConvenioRegistroDto) {
  @IsOptional()
  @IsIn(['pendente', 'aprovado', 'recusado'])
  status?: 'pendente' | 'aprovado' | 'recusado';
}
