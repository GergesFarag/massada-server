import { MenuItem } from "../../menu-items/models/menu-item.model";

export interface FavoriteItem {
    id: string
    userId: string
    menuItemId: string
    menuItem: MenuItem
    createdAt: Date
}