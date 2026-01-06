import { Component, Inject, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { CommonModule } from '@angular/common';
import { WarehouseService } from '../../../../core/services/warehouse';

@Component({
  selector: 'app-add-warehouse-stock-dialog',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, MatDialogModule, 
    MatButtonModule, MatFormFieldModule, MatInputModule, MatSelectModule
  ],
  templateUrl: './add-warehouse-stock-dialogue.html',
  styleUrl: './add-warehouse-stock-dialogue.css'
})
export class AddWarehouseStockDialogComponent implements OnInit {
  private fb = inject(FormBuilder);
  private warehouseService = inject(WarehouseService);
  
  allWarehouses = signal<any[]>([]);
  form!: FormGroup;

  constructor(
    public dialogRef: MatDialogRef<AddWarehouseStockDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { productId: number, productName: string }
  ) {}

  ngOnInit() {
    this.warehouseService.getAll().subscribe(data => this.allWarehouses.set(data));

    this.form = this.fb.group({
      productId: [this.data.productId],
      warehouseId: [null, Validators.required],
      quantity: [0, [Validators.required, Validators.min(0)]]
    });
  }

  onSave() {
    if (this.form.valid) {
      this.dialogRef.close(this.form.value);
    }
  }

  onCancel() {
    this.dialogRef.close();
  }
}