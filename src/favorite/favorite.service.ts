import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Lang } from '../common/lang';
import { FavoriteItem } from './models/favorite-item.model';

@Injectable()
export class FavoriteService {
    constructor(private readonly prisma: PrismaService) { }

    async findMine(userId: string, lang: Lang) {
        const favorites = await this.prisma.favorite.findMany({
            where: { userId },
            include: { menuItem: true },
            orderBy: { createdAt: 'desc' },
        });

        const mappedFavs = favorites.map((fav) => this.mapFavoriteItem(fav, lang))
        return mappedFavs;
    }

    async create(userId: string, menuItemId: string) {
        const item = await this.prisma.menuItem.findUnique({
            where: { id: menuItemId },
        });
        if (!item) {
            throw new NotFoundException('Menu item not found');
        }
        const existing = await this.prisma.favorite.findUnique({
            where: {
                userId_menuItemId: { userId, menuItemId },
            },
        });
        if (existing) {
            throw new ConflictException('Item is already in favorites');
        }
        return this.prisma.favorite.create({
            data: { userId, menuItemId },
        });
    }

    async remove(userId: string, menuItemId: string) {
        const existing = await this.prisma.favorite.findUnique({
            where: {
                userId_menuItemId: { userId, menuItemId },
            },
        });
        if (!existing) {
            throw new NotFoundException('Favorite not found');
        }
        return this.prisma.favorite.delete({
            where: { id: existing.id },
        });
    }




    private mapFavoriteItem(favoriteItem: FavoriteItem, lang: Lang) {
        return {
            id: favoriteItem.id,
            menuItemId: favoriteItem.menuItemId,
            createdAt: favoriteItem.createdAt,
            name: lang === 'en' ? favoriteItem.menuItem.nameEn : favoriteItem.menuItem.nameNl,
            price: favoriteItem.menuItem.price,
            imageUrl: favoriteItem.menuItem.imageUrl
        }
    }
}

