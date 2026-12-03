import { ApiProperty } from "@nestjs/swagger";
import { IsEmail, IsString, MinLength } from "class-validator";

export class RegisterDto {
    @ApiProperty({ example: 'test@example.com', description: 'Email address' })
    @IsEmail()
    email: string;

    @ApiProperty({ example: 'Password123', description: 'Password' })
    @IsString()
    @MinLength(8)
    password: string;

    @ApiProperty({ example: 'John Doe', description: 'Name' })
    @IsString()
    @MinLength(2)
    name: string;
}