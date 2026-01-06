export interface StockDto {
  stockId: number;
  productId: number;
  productName: string;
  warehouseId: number;
  warehouseName: string;
  quantity: number;
  allocatedQuantity: number;
  availableQuantity: number;
  reorderLevel: number;
  status: string;
}

export interface StockUpdateDto {
  productId: number;
  warehouseId: number;
  quantity: number;
}