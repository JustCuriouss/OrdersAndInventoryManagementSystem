import { Component, inject, signal, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA, MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatIconModule } from '@angular/material/icon';
import { OrderService } from '../../../../core/services/order';
import { InvoiceService } from '../../../../core/services/invoice';
import { InvoiceDialogComponent } from '../invoice-dialogue/invoice-dialogue';

@Component({
  selector: 'app-guest-details-dialog',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, MatDialogModule, 
    MatFormFieldModule, MatInputModule, MatButtonModule, 
    MatSnackBarModule, MatIconModule
  ],
  templateUrl: `./guest-details-dialogue.html`,
  styleUrls: [`./guest-details-dialogue.css`]
})
export class GuestDetailsDialogComponent {
  private fb = inject(FormBuilder);
  private dialogRef = inject(MatDialogRef<GuestDetailsDialogComponent>);
  private snackBar = inject(MatSnackBar);
  private orderService = inject(OrderService);
  private invoiceService = inject(InvoiceService);
  private dialog = inject(MatDialog);

  isProcessing = signal(false);
  errorMessage = signal<string | null>(null);

  constructor(@Inject(MAT_DIALOG_DATA) public data: { items: any[] }) {}

  guestForm = this.fb.group({
    guestName: ['', Validators.required],
    guestEmail: ['', [Validators.required, Validators.email]],
    guestPhone: ['', [Validators.required, Validators.pattern('^[0-9]{10}$')]]
  });

  confirm() {
    if (this.guestForm.invalid) return;

    this.isProcessing.set(true);
    this.errorMessage.set(null);

    const formValue = this.guestForm.getRawValue();
    
    const payload: any = {
      guestName: formValue.guestName ?? '',
      guestEmail: formValue.guestEmail ?? '',
      guestPhone: formValue.guestPhone ?? '',
      items: this.data.items
    };

    // 1. Place the Order
    this.orderService.placeGuestOrder(payload).subscribe({
      next: (order) => {
        // 2. Generate the Invoice (This replaces the 'payOrder' call)
        this.invoiceService.generateInvoice(order.orderId).subscribe({
          next: (invoice) => {
            this.isProcessing.set(false);
            
            // Success SnackBar
            this.snackBar.open('✅ Order Placed and Invoice Generated!', 'Close', {
              duration: 3000,
              verticalPosition: 'top'
            });

            // 3. Open the Invoice Dialog with the returned invoice data
            this.dialog.open(InvoiceDialogComponent, {
              data: invoice,
              width: '550px'
            });

            this.dialogRef.close(true);
          },
          error: (err) => this.handleError(err)
        });
      },
      error: (err) => this.handleError(err)
    });
  }

  private handleError(err: any) {
    this.isProcessing.set(false);
    this.errorMessage.set(err.error?.message || 'Transaction failed.');
  }
}