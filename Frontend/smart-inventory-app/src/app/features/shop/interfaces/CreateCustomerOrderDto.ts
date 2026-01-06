import { CreateOrderItemDto } from "./CreateOrderItemDto";

export interface CreateCustomerOrderDto {
  items: CreateOrderItemDto[];
}