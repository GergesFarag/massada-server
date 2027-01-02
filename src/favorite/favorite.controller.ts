import { Body, Controller, Delete, Get, Param, Post, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { FavoriteService } from "./favorite.service";
import type { Lang } from "../common/lang";
import { CreateFavoriteDto } from "./dto/create-favorite.dto";
import type { ReqUser } from "../auth/strategies/jwt.strategy";
import { LangQuery } from "../common/decorators/lang.decorator";
import { CurrentUser } from "../auth/decorators/current-user.decorator";

@ApiTags('favorites')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('favorites')
export class FavoriteController {
    constructor(private readonly favoritesService: FavoriteService) { }
    @Get()
    findMine(@CurrentUser() user: ReqUser, @LangQuery() lang: Lang) {
        return this.favoritesService.findMine(user.id, lang);
    }
    @Post()
    create(@CurrentUser() user: ReqUser, @Body() dto: CreateFavoriteDto) {
        return this.favoritesService.create(user.id, dto.menuItemId);
    }
    @Delete(':menuItemId')
    remove(@CurrentUser() user: ReqUser, @Param('menuItemId') menuItemId: string) {
        return this.favoritesService.remove(user.id, menuItemId);
    }
}