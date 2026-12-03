import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Lang } from '../common/lang';
import { MenuItem } from './models/menu-item.model';
import { CreateMenuItemDto } from './dto/create-menu-item.dto';
import { UpdateMenuItemDto } from './dto/update-menu-item.dto';

@Injectable()
export class MenuItemsService {
    constructor(private readonly prisma: PrismaService) { }

    async findAll(lang: Lang, categoryId?: string) {
        const items = await this.prisma.menuItem.findMany({
            where: {
                ...(categoryId ? { categoryId } : {}),
                isAvailable: true,
            },
            orderBy: { sortOrder: 'asc' },
        });
        return items.map((item) => this.mapItem(item, lang));
    }

    async findOne(id: string, lang: Lang) {
        const item = await this.prisma.menuItem.findUnique({
            where: { id },
        });
        if (!item) throw new NotFoundException('Item Not Found');
        return this.mapItem(item, lang);
    }

    async findAllAdmin() {
        return this.prisma.menuItem.findMany({
            orderBy: { sortOrder: 'asc' },
        });
    }

    async create(dto: CreateMenuItemDto) {
        await this.ensureCategoryExists(dto.categoryId);
        return this.prisma.menuItem.create({ data: dto });
    }

    async update(id: string, dto: UpdateMenuItemDto) {
        await this.ensureExists(id);
        if (dto.categoryId) {
            await this.ensureCategoryExists(dto.categoryId);
        }
        return this.prisma.menuItem.update({ where: { id }, data: dto });
    }

    async remove(id: string) {
        await this.ensureExists(id);
        return this.prisma.menuItem.delete({ where: { id } });
    }

    private mapItem(item: MenuItem, lang: Lang) {
        return {
            id: item.id,
            categoryId: item.categoryId,
            name: lang === 'en' ? item.nameEn : item.nameNl,
            description: lang === 'en' ? item.descriptionEn : item.descriptionNl,
            nameNl: item.nameNl,
            nameEn: item.nameEn,
            descriptionNl: item.descriptionNl,
            descriptionEn: item.descriptionEn,
            price: item.price,
            isAvailable: item.isAvailable,
            sortOrder: item.sortOrder,
        };
    }

    private async ensureExists(id: string) {
        const found = await this.prisma.menuItem.findUnique({ where: { id } });
        if (!found) throw new NotFoundException('Item Not Found');
    }

    private async ensureCategoryExists(categoryId: string) {
        const found = await this.prisma.category.findUnique({
            where: { id: categoryId },
        });
        if (!found) throw new NotFoundException('Category not found');
    }
}
