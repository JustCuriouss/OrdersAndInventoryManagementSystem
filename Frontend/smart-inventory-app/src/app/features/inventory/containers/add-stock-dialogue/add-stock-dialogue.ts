import { Component, Inject, inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { StockService } from '../../../../core/services/stock';

@Component({
  selector: 'app-add-stock-dialog',
  standalone: true,
  imports: [MatDialogModule, MatButtonModule, MatFormFieldModule, MatInputModule, ReactiveFormsModule],
  templateUrl: './add-stock-dialogue.html',
  styleUrls: ['./add-stock-dialogue.css']
})
export class AddStockDialogComponent {
  private fb = inject(FormBuilder);
  private stockService = inject(StockService);
  form: FormGroup;

  constructor(
    public dialogRef: MatDialogRef<AddStockDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {
    this.form = this.fb.group({
      productId: [data.productId],
      warehouseId: [data.warehouseId],
      quantity: [null, [Validators.required, Validators.min(1)]]
    });
  }

  submit() {
    if (this.form.valid) {
      this.stockService.addStock(this.form.value).subscribe({
        next: () => this.dialogRef.close(true),
        error: (err) => alert('Failed to add stock: ' + err.message)
      });
    }
  }
}