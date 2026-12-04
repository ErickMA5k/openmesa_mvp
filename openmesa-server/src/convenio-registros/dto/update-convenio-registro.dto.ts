import { PartialType } from '@nestjs/mapped-types';
import { CreateConvenioRegistroDto } from './create-convenio-registro.dto.js';

export class UpdateConvenioRegistroDto extends PartialType(CreateConvenioRegistroDto) {}
