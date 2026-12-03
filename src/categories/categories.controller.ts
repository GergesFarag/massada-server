import { Controller, Get } from '@nestjs/common';
import { CategoriesService } from './categories.service';
import { LangQuery } from '../common/decorators/lang.decorator';
import type { Lang } from '../common/lang';
import { ApiTags } from '@nestjs/swagger';

@Controller('categories')
@ApiTags('categories')
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) { }
  
  @Get()
  findAll(@LangQuery() lang: Lang) {
    return this.categoriesService.findAll(lang);
  }
}
