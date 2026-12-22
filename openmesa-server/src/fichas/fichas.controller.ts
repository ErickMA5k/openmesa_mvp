import { Body, Controller, Delete, Get, Param, Post, Query } from '@nestjs/common';
import { FichasService } from './fichas.service.js';
import { CreateFichaDto } from './dto/create-ficha.dto.js';
import { IssueFichasQrDto } from './dto/issue-fichas-qr.dto.js';
import { ListFichasQueryDto } from './dto/list-fichas-query.dto.js';
import { RedeemFichaQrDto } from './dto/redeem-ficha-qr.dto.js';
import { CurrentUser, Roles, type AuthenticatedUser } from '../auth/auth.decorators.js';

@Controller('fichas')
export class FichasController {
  constructor(private readonly fichasService: FichasService) {}

  @Post('vales')
  @Roles('caixa')
  issueQrVouchers(
    @Body() dto: IssueFichasQrDto,
    @CurrentUser() usuario: AuthenticatedUser,
  ) {
    return this.fichasService.emitirValesQr(dto, usuario);
  }

  @Post('vales/resgatar')
  @Roles('fiscal')
  redeemQrVoucher(
    @Body() dto: RedeemFichaQrDto,
    @CurrentUser() usuario: AuthenticatedUser,
  ) {
    return this.fichasService.resgatarValeQr(dto, usuario);
  }

  @Post()
  @Roles('fiscal')
  create(
    @Body() createFichaDto: CreateFichaDto,
    @CurrentUser() usuario: AuthenticatedUser,
  ) {
    return this.fichasService.create(createFichaDto, usuario);
  }

  @Roles('admin', 'fiscal', 'caixa')
  @Get()
  findAll(
    @Query() query: ListFichasQueryDto,
    @CurrentUser() usuario: AuthenticatedUser,
  ) {
    return this.fichasService.findAll(query, usuario);
  }

  @Roles('admin', 'fiscal', 'caixa')
  @Get(':id')
  findOne(@Param('id') id: string, @CurrentUser() usuario: AuthenticatedUser) {
    return this.fichasService.findOne(id, usuario);
  }

  @Roles('admin', 'fiscal')
  @Delete(':id')
  remove(@Param('id') id: string, @CurrentUser() usuario: AuthenticatedUser) {
    return this.fichasService.remove(id, usuario);
  }
}
