export interface ProductStockDto {
  productId: number;
  name: string;
  sku: string;
  description: string;
  price: number;
  stock: number; // Changed from unitsInStock to stock
  isActive: boolean;
  categoryName: string;
  categoryId: number;
}