import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Category } from './models/category.model';
import { Lang } from '../common/lang';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';

@Injectable()
export class CategoriesService {
    constructor(private readonly prisma: PrismaService) { }

    async findAll(lang: Lang) {
        const rows = await this.prisma.category.findMany({
            where: { isActive: true },
            orderBy: { sortOrder: 'asc' }
        });
        return rows.map((c) => this.mapCategory(c, lang));
    }

    async findAllAdmin() {
        return this.prisma.category.findMany({
            orderBy: { sortOrder: 'asc' },
        });
    }

    async create(dto: CreateCategoryDto) {
        return this.prisma.category.create({ data: dto });
    }

    async update(id: string, dto: UpdateCategoryDto) {
        await this.ensureExists(id);
        return this.prisma.category.update({ where: { id }, data: dto });
    }

    async remove(id: string) {
        await this.ensureExists(id);
        return this.prisma.category.delete({ where: { id } });
    }

    private mapCategory(category: Category, lang: Lang) {
        return {
            id: category.id,
            name: lang === 'en' ? category.nameEn : category.nameNl,
            nameNl: category.nameNl,
            nameEn: category.nameEn,
            sortOrder: category.sortOrder,
            isActive: category.isActive
        };
    };

    private async ensureExists(id: string) {
        const found = await this.prisma.category.findUnique({ where: { id } });
        if (!found) throw new NotFoundException('Category not found');
    }



}
