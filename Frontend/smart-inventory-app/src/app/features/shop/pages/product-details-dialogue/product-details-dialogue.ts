import { Component, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { A11yModule } from '@angular/cdk/a11y';
import { ShopService } from '../../../../core/services/shop';
import { ProductStockDto } from '../../interfaces/ProductStockDto';

@Component({
  selector: 'app-product-detail-dialog',
  standalone: true,
  imports: [
    CommonModule, 
    MatDialogModule, 
    MatButtonModule, 
    MatIconModule, 
    MatChipsModule,
    A11yModule
  ],
  templateUrl: './product-details-dialogue.html',
  styleUrl: './product-details-dialogue.css'
})
export class ProductDetailDialogComponent {
  data: ProductStockDto = inject(MAT_DIALOG_DATA);
  private shopService = inject(ShopService);

  getQuantity(): number {
    const item = this.shopService.cart().find(i => i.productId === this.data.productId);
    return item ? item.quantity : 0;
  }

  addToCart() {
    if (this.data.stock > 0) {
      this.shopService.addToCart(this.data);
    }
  }

  increment() {
    const currentQty = this.getQuantity();
    if (currentQty < this.data.stock) {
      this.shopService.updateQuantity(this.data.productId, currentQty + 1);
    }
  }

  decrement() {
    const currentQty = this.getQuantity();
    this.shopService.updateQuantity(this.data.productId, currentQty - 1);
  }
}