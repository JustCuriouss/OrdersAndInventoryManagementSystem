import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { OrderService } from '../../../../core/services/order';
import { ShopService } from '../../../../core/services/shop';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, RouterModule, MatButtonModule, MatIconModule],
  templateUrl: './cart.html',
  styleUrl: './cart.css'
})
export class CartComponent {
  private shopService = inject(ShopService);
  private orderService = inject(OrderService);
  private router = inject(Router);

  cart = this.shopService.cart;
  totalAmount = this.shopService.totalAmount;

  updateQty(productId: number, newQty: number): void {
    if (newQty < 1) {
      this.removeItem(productId);
      return;
    }
    this.shopService.updateQuantity(productId, newQty);
  }

  removeItem(productId: number): void {
    this.shopService.removeFromCart(productId);
  }

  placeOrder(): void {
    const orderData = {
      items: this.cart().map(item => ({
        productId: item.productId,
        quantity: item.quantity
      }))
    };

    this.orderService.placeCustomerOrder(orderData).subscribe({
      next: () => {
        this.shopService.clearCart();
        this.router.navigate(['/shop/customer/my-orders']);
      }
    });
  }
}