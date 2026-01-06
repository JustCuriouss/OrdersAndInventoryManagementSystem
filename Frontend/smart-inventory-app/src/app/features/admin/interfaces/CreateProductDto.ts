export interface CreateProductDto {
  name: string;
  sku: string;
  description: string;
  price: number;
  reorderLevel: number;
  categoryId: number;
}