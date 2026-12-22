import { IsString, Matches } from 'class-validator';

export class RedeemFichaQrDto {
  @IsString()
  @Matches(/^om1_[A-Za-z0-9_-]{43}$/)
  token!: string;
}
