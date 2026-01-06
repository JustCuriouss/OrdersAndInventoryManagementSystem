export interface ProductDto {
  productId: number;
  name: string;
  sku: string;
  description: string;
  price: number;
  reorderLevel: number;
  isActive: boolean;
  categoryName: string;
  categoryId: number;
}

