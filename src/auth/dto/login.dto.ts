import { ApiProperty } from "@nestjs/swagger";
import { IsEmail, IsString, MinLength } from "class-validator";

export class LoginDto {
    @ApiProperty({ example: 'test@example.com', description: 'Email address' })
    @IsEmail()
    email: string;

    @ApiProperty({ example: 'Password123', description: 'Password' })
    @IsString()
    @MinLength(8)
    password: string;
}