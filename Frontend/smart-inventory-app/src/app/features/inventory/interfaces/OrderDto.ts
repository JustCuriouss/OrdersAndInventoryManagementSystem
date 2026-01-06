export interface OrderItemDto {
  productId: number;
  productName: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export interface OrderDto {
  orderId: number;
  orderDate: string;
  orderStatus: string;
  totalAmount: number;
  customerName: string;
  customerEmail: string;
  rejectionReason?: string;
  paymentStatus: string;
  items: OrderItemDto[];
}

export interface RejectOrderDto {
  reason: string;
}