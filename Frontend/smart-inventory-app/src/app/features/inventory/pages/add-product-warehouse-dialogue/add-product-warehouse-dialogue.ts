import { Component, Inject, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { CommonModule } from '@angular/common';
import { ProductService } from '../../../../core/services/product';

@Component({
  selector: 'app-add-product-warehouse-dialog',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, MatDialogModule, 
    MatButtonModule, MatFormFieldModule, MatInputModule, MatSelectModule
  ],
  templateUrl:'./add-product-warehouse-dialogue.html',
  styleUrls: ['./add-product-warehouse-dialogue.css']
})
export class AddProductWarehouseDialogComponent implements OnInit {
  private fb = inject(FormBuilder);
  private productService = inject(ProductService);
  
  allProducts = signal<any[]>([]);
  form!: FormGroup;

  constructor(
    public dialogRef: MatDialogRef<AddProductWarehouseDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { warehouseId: number, warehouseName: string }
  ) {}

  ngOnInit() {
    this.productService.getAllProducts().subscribe(data => this.allProducts.set(data));

    this.form = this.fb.group({
      productId: [null, Validators.required],
      warehouseId: [this.data.warehouseId],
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