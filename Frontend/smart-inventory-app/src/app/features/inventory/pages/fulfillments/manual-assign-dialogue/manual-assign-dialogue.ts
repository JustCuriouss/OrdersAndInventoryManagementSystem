import { Component, Inject, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { FulfillmentService } from '../../../../../core/services/fulfillment';

@Component({
  selector: 'app-manual-assign-dialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatFormFieldModule, MatSelectModule, MatButtonModule, MatProgressSpinnerModule],
  templateUrl: './manual-assign-dialogue.html',
  styleUrls: ['./manual-assign-dialogue.css']
})
export class ManualAssignDialog implements OnInit {
  private fulfillmentService = inject(FulfillmentService);
  
  warehouses = signal<any[]>([]);
  isLoading = signal(true);
  selectedWarehouseId = signal<number | null>(null);

  constructor(
    public dialogRef: MatDialogRef<ManualAssignDialog>,
    @Inject(MAT_DIALOG_DATA) public data: { orderId: number }
  ) {}

  ngOnInit() {
    this.fulfillmentService.getEligibleWarehouses(this.data.orderId).subscribe({
      next: (list) => {
        this.warehouses.set(list);
        this.isLoading.set(false);
      },
      error: () => this.isLoading.set(false)
    });
  }

  confirm() {
    const warehouseId = this.selectedWarehouseId();
    if (warehouseId) {
      this.fulfillmentService.assignWarehouse({ 
        orderId: this.data.orderId, 
        warehouseId 
      }).subscribe(() => this.dialogRef.close(true));
    }
  }
}