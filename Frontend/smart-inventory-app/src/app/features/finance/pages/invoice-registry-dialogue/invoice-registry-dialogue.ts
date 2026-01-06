import { Component, Inject, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { InvoiceDto } from '../../../../core/services/invoice';

@Component({
  selector: 'app-invoice-registry-dialogue',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule, MatIconModule],
  templateUrl: './invoice-registry-dialogue.html',
  styleUrl: './invoice-registry-dialogue.css'
})
export class InvoiceRegistryDialogComponent {
  private dialogRef = inject(MatDialogRef<InvoiceRegistryDialogComponent>);

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: InvoiceDto
  ) {}

  printInvoice() {
    window.print();
  }

  close() {
    this.dialogRef.close();
  }
}