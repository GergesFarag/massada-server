import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Fulfillment } from "../../generated/prisma/enums";
import { ArrayMinSize, IsArray, IsEnum, IsOptional, IsString, ValidateIf, ValidateNested } from "class-validator";
import { CreateOrderItemDto } from "../../order-item/dto/create-order-item.dto";
import { Type } from "class-transformer";

export class CreateOrderDto {
    @ApiProperty({ enum: Fulfillment })
    @IsEnum(Fulfillment)
    fulfillment: Fulfillment

    @ApiPropertyOptional()
    @ValidateIf((dto: CreateOrderDto) => dto.fulfillment === Fulfillment.DELIVERY)
    @IsString()
    address?: string

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    notes?: string

    @ApiProperty({ type: [CreateOrderItemDto] })
    @IsArray()
    @ArrayMinSize(1)
    @ValidateNested({ each: true })
    @Type(() => CreateOrderItemDto)
    items: CreateOrderItemDto[]
}