import { Module } from '@nestjs/common';
import { MenuItemsService } from './menu-items.service';
import { MenuItemsController } from './menu-items.controller';
import { AdminMenuItemsController } from './admin-menu-items.controller';

@Module({
  controllers: [MenuItemsController, AdminMenuItemsController],
  providers: [MenuItemsService],
  exports: [MenuItemsService],
})
export class MenuItemsModule {}
