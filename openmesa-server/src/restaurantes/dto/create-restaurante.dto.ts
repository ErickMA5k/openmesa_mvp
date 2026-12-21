import { IsString, MaxLength, MinLength } from 'class-validator';

export class CreateRestauranteDto {
  @IsString()
  @MinLength(1)
  @MaxLength(30)
  id!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(100)
  nome!: string;
}
