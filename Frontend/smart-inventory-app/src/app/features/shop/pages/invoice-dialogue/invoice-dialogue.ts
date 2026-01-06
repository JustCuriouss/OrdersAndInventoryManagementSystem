import { Component, Inject, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { InvoiceDto } from '../../../../core/services/invoice';

@Component({
  selector: 'app-invoice-dialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule, MatIconModule],
  templateUrl: './invoice-dialogue.html',
  styleUrl: './invoice-dialogue.css'
})
export class InvoiceDialogComponent {
  private dialogRef = inject(MatDialogRef<InvoiceDialogComponent>);

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: InvoiceDto
  ) {}

  printInvoice() {
    // Basic print functionality
    window.print();
  }

  close() {
    this.dialogRef.close();
  }
}