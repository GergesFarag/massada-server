import { Body, Controller, Get, Param, Patch, Query, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { RolesGuard } from "../auth/guards/roles.guard";
import { Role } from "../generated/prisma/enums";
import { Roles } from "../auth/decorators/roles.decorator";
import { OrderService } from "./order.service";
import { ListOrdersQueryDto } from "./dto/list-orders-query.dto";
import { LangQuery } from "../common/decorators/lang.decorator";
import type { Lang } from "../common/lang";
import { UpdateOrderStatusDto } from "./dto/update-order-status.dto";

@ApiTags('admin-orders')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
@Controller('admin/orders')
export class AdminOrderController {
    constructor(private readonly orderService: OrderService) { }

    @Get()
    findAll(@Query() query: ListOrdersQueryDto, @LangQuery() lang: Lang) {
        return this.orderService.findAllAdmin(lang, query.status);
    }

    @Patch(':id/status')
    updateStatus(@Param('id') orderId: string, @Body() dto: UpdateOrderStatusDto) {
        return this.orderService.updateStatus(orderId, dto.status);
    }

}