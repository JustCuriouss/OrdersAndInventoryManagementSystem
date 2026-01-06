import { CreateOrderItemDto } from "./CreateOrderItemDto";

export interface CreateGuestOrderDto {
  items: CreateOrderItemDto[];
  guestName: string;
  guestEmail: string;
  guestPhone: string;
}