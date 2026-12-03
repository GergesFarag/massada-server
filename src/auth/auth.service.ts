import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { JwtService } from '@nestjs/jwt';
import { RegisterDto } from './dto/register.dto';
import * as bcrypt from "bcrypt";
import { Role } from '../generated/prisma/enums';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
    constructor(private readonly prisma: PrismaService,
        private readonly jwtService: JwtService
    ) { }

    async register(dto: RegisterDto) {
        const { email, name, password } = dto;
        const existing = await this.prisma.user.findUnique({
            where: {
                email: email
            }
        });
        if (existing) {
            throw new ConflictException('Email is already registered');
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await this.prisma.user.create({
            data: {
                email: email,
                passwordHash: hashedPassword,
                name: name,
                role: Role.USER
            }
        });
        return this.buildAuthResponse(user.id, user.email, user.name, user.role);
    }

    async login(dto: LoginDto) {
        const { email, password } = dto;
        const existing = await this.prisma.user.findUnique({
            where: {
                email
            }
        });
        if (!existing) {
            throw new UnauthorizedException('Invalid Credentials');
        }
        const ok = await bcrypt.compare(password, existing.passwordHash);
        if (!ok) {
            throw new UnauthorizedException('Invalid Credentials');
        }
        return this.buildAuthResponse(existing.id, existing.email, existing.name, existing.role);
    }

    private buildAuthResponse(id: string, email: string, name: string, role: Role) {
        const payload = { sub: id, email, role };
        return {
            accessToken: this.jwtService.sign(payload),
            user: {
                id, email, name, role
            }
        }
    }
}
