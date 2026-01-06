import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { ShopService } from '../../../../core/services/shop';
import { OrderService } from '../../../../core/services/order';
import { GuestDetailsDialogComponent } from '../guest-details-dialogue/guest-details-dialogue';

@Component({
  selector: 'app-executive-cart',
  standalone: true,
  imports: [CommonModule, RouterModule, MatButtonModule, MatIconModule, MatDialogModule],
  templateUrl: './executive-cart.html',
  styleUrl: './executive-cart.css'
})
export class ExecutiveCartComponent {
  private shopService = inject(ShopService);
  private orderService = inject(OrderService);
  private router = inject(Router);
  private dialog = inject(MatDialog);

  cart = this.shopService.cart;
  totalAmount = this.shopService.totalAmount;

  updateQty(productId: number, newQty: number): void {
    if (newQty < 1) {
      this.shopService.removeFromCart(productId);
      return;
    }
    this.shopService.updateQuantity(productId, newQty);
  }

  removeItem(productId: number): void {
    this.shopService.removeFromCart(productId);
  }

  placeOrder(): void {
  const dialogRef = this.dialog.open(GuestDetailsDialogComponent, {
    width: '450px',
    disableClose: true,
    data: { 
      items: this.cart().map(item => ({
        productId: item.productId,
        quantity: item.quantity
      }))
    }
  });

  dialogRef.afterClosed().subscribe(success => {
    if (success) {
      this.shopService.clearCart();
      this.router.navigate(['/shop/sales/all-orders']);
    }
  });
}
}