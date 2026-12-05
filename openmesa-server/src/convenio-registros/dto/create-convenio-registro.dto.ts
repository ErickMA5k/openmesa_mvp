import { IsInt, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';

export class CreateConvenioRegistroDto {
  @IsString()
  @MaxLength(100)
  empresa!: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  solicitante?: string;

  @IsString()
  @MaxLength(30)
  restauranteId!: string;

  @IsInt()
  @Min(1)
  @Max(999999)
  quantidade!: number;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  observacao?: string;
}
