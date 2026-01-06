import { Component, Inject, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { CommonModule } from '@angular/common';
import { ProductDto } from '../../interfaces/ProductDto';

@Component({
  selector: 'app-product-form-dialog',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, MatDialogModule, 
    MatButtonModule, MatFormFieldModule, MatInputModule, MatSelectModule
  ],
  templateUrl:'./product-form-dialogue.html',
  styleUrls: ['./product-form-dialogue.css']
})
export class ProductFormDialogComponent implements OnInit {
  private fb = inject(FormBuilder);
  productForm!: FormGroup;
  isEdit = false;

  constructor(
    public dialogRef: MatDialogRef<ProductFormDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { product?: ProductDto, categories: any[] }
  ) {}

  ngOnInit() {
    this.isEdit = !!this.data.product;
    
    this.productForm = this.fb.group({
      name: [this.data.product?.name || '', Validators.required],
      sku: [this.data.product?.sku || '', Validators.required],
      description: [this.data.product?.description || '', Validators.required],
      price: [this.data.product?.price , [Validators.required, Validators.min(0.01)]],
      reorderLevel: [this.data.product?.reorderLevel, Validators.required],
      categoryId: [this.data.product?.categoryId ?? null, Validators.required]
    });
  }

  onSave() {
    if (this.productForm.valid) {
      this.dialogRef.close(this.productForm.value);
    }
  }

  onCancel() {
    this.dialogRef.close();
  }
}