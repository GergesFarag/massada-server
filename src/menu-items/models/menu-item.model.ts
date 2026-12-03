export interface MenuItem {
    id: string,
    categoryId: string;
    nameNl: string;
    nameEn: string;
    descriptionNl: string;
    descriptionEn: string;
    price: number;
    isAvailable: boolean;
    sortOrder: number;
}