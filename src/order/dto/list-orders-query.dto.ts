import { ApiPropertyOptional } from "@nestjs/swagger";
import { OrderStatus } from "../../generated/prisma/enums";
import { IsEnum, IsOptional } from "class-validator";

export class ListOrdersQueryDto {
    @ApiPropertyOptional({ enum: OrderStatus })
    @IsOptional()
    @IsEnum(OrderStatus)
    status?: OrderStatus
}