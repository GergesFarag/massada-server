import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsBoolean, IsInt, IsOptional, IsString, MinLength } from "class-validator";
import { Category } from "../models/category.model";

export class CreateCategoryDto {

    @ApiProperty()
    @IsString()
    @MinLength(2)
    nameNl: string;

    @ApiProperty()
    @IsString()
    @MinLength(2)
    nameEn: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsInt()
    sortOrder?: number;

    @ApiPropertyOptional()
    @IsOptional()
    @IsBoolean()
    isActive?: boolean;
}