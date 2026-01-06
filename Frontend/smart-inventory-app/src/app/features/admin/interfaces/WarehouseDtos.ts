export interface WarehouseDto {
  warehouseId: number;
  name: string;
  building: string;
  street: string;
  city: string;
  state: string;
  zipCode: string;
}

export interface CreateWarehouseDto {
  name: string;
  building: string;
  street: string;
  city: string;
  state: string;
  zipCode: string;
}