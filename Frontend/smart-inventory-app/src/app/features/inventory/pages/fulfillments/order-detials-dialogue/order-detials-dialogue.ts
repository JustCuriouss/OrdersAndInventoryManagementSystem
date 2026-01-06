import { Component, Inject, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { FulfillmentService } from '../../../../../core/services/fulfillment';
import { OrderDto } from '../../../interfaces/OrderDto';
import { ReasonDialog } from '../reason-dialogue/reason-dialogue';
import { ManualAssignDialog } from '../manual-assign-dialogue/manual-assign-dialogue';

@Component({
  selector: 'app-order-details-dialogue',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatTableModule, MatButtonModule, MatIconModule],
  templateUrl: './order-detials-dialogue.html',
  styleUrl: './order-detials-dialogue.css'
})
export class OrderDetailsDialog {
  private fulfillmentService = inject(FulfillmentService);
  private dialog = inject(MatDialog);
  
  displayedColumns: string[] = ['productName', 'quantity', 'totalPrice'];
  errorMessage = signal<string | null>(null);

  constructor(
    public dialogRef: MatDialogRef<OrderDetailsDialog>,
    @Inject(MAT_DIALOG_DATA) public data: { order: OrderDto }
  ) {}

  private handleResponse(obs: any) {
    this.errorMessage.set(null);
    obs.subscribe({
      next: () => this.dialogRef.close(true),
      error: (err: any) => {
        const msg = err.error?.message || err.message || 'Action failed. Please try again.';
        this.errorMessage.set(msg);
      }
    });
  }

  onAutoAssign() {
    this.handleResponse(this.fulfillmentService.autoAssign(this.data.order.orderId));
  }

  onPack() {
    this.handleResponse(this.fulfillmentService.packOrder(this.data.order.orderId));
  }

  onDispatch() {
    this.handleResponse(this.fulfillmentService.dispatchOrder(this.data.order.orderId));
  }

  onMarkAsDelivered() {
    this.handleResponse(this.fulfillmentService.markAsDelivered(this.data.order.orderId));
  }

  onManualAssign() {
    this.errorMessage.set(null);
    const assignRef = this.dialog.open(ManualAssignDialog, {
      width: '450px',
      data: { orderId: this.data.order.orderId }
    });

    assignRef.afterClosed().subscribe(success => {
      if (success) this.dialogRef.close(true);
    });
  }

  onReject() {
    this.errorMessage.set(null);
    const dialogRef = this.dialog.open(ReasonDialog, {
      width: '400px',
      data: { title: 'Reject Order', label: 'Reason for Rejection' }
    });

    dialogRef.afterClosed().subscribe(reason => {
      if (reason) {
        this.handleResponse(this.fulfillmentService.rejectOrder(this.data.order.orderId, { reason }));
      }
    });
  }
}