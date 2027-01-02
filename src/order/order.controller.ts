import { Body, Controller, Get, Param, Post, Query, UseGuards } from '@nestjs/common';
import { OrderService } from './order.service';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import type { ReqUser } from '../auth/strategies/jwt.strategy';
import { CreateOrderDto } from './dto/create-order.dto';
import { LangQuery } from '../common/decorators/lang.decorator';
import type { Lang } from '../common/lang';
import { OrderStatus } from '../generated/prisma/enums';

@ApiTags('orders')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('orders')
export class OrderController {
  constructor(private readonly orderService: OrderService) { }

  @Post()
  create(@CurrentUser() user: ReqUser, @Body() dto: CreateOrderDto) {
    return this.orderService.create(user.id, dto);
  }

  @Get("me")
  findMine(@CurrentUser() user: ReqUser, @LangQuery() lang: Lang, @Query('status') status?: OrderStatus) {
    return this.orderService.find(user.id, lang, status);
  }

  @Get(":id")
  findOne(@CurrentUser() user: ReqUser, @Param("id") orderId: string, @LangQuery() lang: Lang) {
    return this.orderService.findOne(user.id, orderId, lang);
  }

}
