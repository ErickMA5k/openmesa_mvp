import { IsBoolean } from 'class-validator';

export class UpdateUsuarioStatusDto {
  @IsBoolean()
  ativo: boolean;
}
