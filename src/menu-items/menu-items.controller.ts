import { Controller, Get, Param, Query } from '@nestjs/common';
import { MenuItemsService } from './menu-items.service';
import { LangQuery } from '../common/decorators/lang.decorator';
import type { Lang } from '../common/lang';

@Controller('menu-items')
export class MenuItemsController {
  constructor(private readonly menuItemsService: MenuItemsService) { }

  @Get()
  findAll(@LangQuery() lang: Lang, @Query('categoryId') categoryId?: string) {
    return this.menuItemsService.findAll(lang, categoryId);
  }

  @Get(":id")
  findOne(@Param("id") itemId: string, @LangQuery() lang: Lang) {
    return this.menuItemsService.findOne(itemId, lang);
  }
  
}
