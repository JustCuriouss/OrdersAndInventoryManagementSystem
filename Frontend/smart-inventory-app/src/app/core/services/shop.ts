import { Injectable, signal, computed } from '@angular/core';
import { OrderItemDto } from '../../features/inventory/interfaces/OrderDto';
import { ProductStockDto } from '../../features/shop/interfaces/ProductStockDto';

@Injectable({
  providedIn: 'root'
})
export class ShopService {
  private cartItems = signal<OrderItemDto[]>([]);

  cart = computed(() => this.cartItems());
  
  totalAmount = computed(() => 
    this.cartItems().reduce((acc, item) => acc + item.totalPrice, 0)
  );

  addToCart(product: ProductStockDto) {
    const current = this.cartItems();
    const existing = current.find(i => i.productId === product.productId);

    if (existing) {
      this.cartItems.set(current.map(i => 
        i.productId === product.productId 
          ? { ...i, quantity: i.quantity + 1, totalPrice: (i.quantity + 1) * i.unitPrice } 
          : i
      ));
    } else {
      this.cartItems.set([...current, {
        productId: product.productId,
        productName: product.name,
        quantity: 1,
        unitPrice: product.price,
        totalPrice: product.price
      }]);
    }
  }

  updateQuantity(productId: number, quantity: number) {
    if (quantity <= 0) {
      this.removeFromCart(productId);
      return;
    }
    this.cartItems.set(this.cartItems().map(i => 
      i.productId === productId 
        ? { ...i, quantity, totalPrice: quantity * i.unitPrice } 
        : i
    ));
  }

  removeFromCart(productId: number) {
    this.cartItems.set(this.cartItems().filter(i => i.productId !== productId));
  }

  clearCart() {
    this.cartItems.set([]);
  }
}