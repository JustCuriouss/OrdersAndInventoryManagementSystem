import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { FulfillmentService } from '../../../../core/services/fulfillment';
import { OrderDto } from '../../../inventory/interfaces/OrderDto';

@Component({
  selector: 'app-order-details-dialog',
  standalone: true,
  imports: [
    CommonModule, 
    MatDialogModule, 
    MatButtonModule, 
    MatIconModule, 
    MatSnackBarModule
  ],
  templateUrl: './order-details.html',
  styleUrl: './order-details.css'
})
export class OrderDetailsDialogComponent {
  public data: OrderDto = inject(MAT_DIALOG_DATA);
  private dialogRef = inject(MatDialogRef<OrderDetailsDialogComponent>);
  private fulfillmentService = inject(FulfillmentService);
  private snackBar = inject(MatSnackBar);

  isCancellable(status: string): boolean {
    const cancellableStatuses = ['new', 'approved', 'packed', 'created'];
    return cancellableStatuses.includes(status?.toLowerCase());
  }

  cancelOrder(): void {
    if (confirm(`Are you sure you want to cancel Order #${this.data.orderId}?`)) {
      this.fulfillmentService.cancelOrder(this.data.orderId).subscribe({
        next: () => {
          this.snackBar.open('✅ Order cancelled successfully', 'Close', {
            duration: 3000,
            panelClass: ['success-snackbar']
          });
          this.dialogRef.close(true); 
        },
        error: (err) => {
          console.error('Cancellation failed', err);
          this.snackBar.open('❌ Failed to cancel order', 'Close', { duration: 3000 });
        }
      });
    }
  }
}