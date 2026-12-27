export interface MenuItem {
  id: string;
  categoryId: string;
  nameNl: string;
  nameEn: string;
  imageUrl: string | null;
  descriptionNl: string;
  descriptionEn: string;
  price: number;
  isAvailable: boolean;
  sortOrder: number;
}
