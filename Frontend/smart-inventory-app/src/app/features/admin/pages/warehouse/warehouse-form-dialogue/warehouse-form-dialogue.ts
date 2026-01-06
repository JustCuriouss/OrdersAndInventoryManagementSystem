import { Component, Inject, inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { WarehouseDto } from '../../../interfaces/WarehouseDtos';

@Component({
  selector: 'app-warehouse-dialog',
  standalone: true,
  imports: [MatDialogModule, MatButtonModule, MatFormFieldModule, MatInputModule, ReactiveFormsModule],
  templateUrl: './warehouse-form-dialogue.html',
  styleUrls: ['./warehouse-form-dialogue.css']
})
export class WarehouseDialogComponent {
  private fb = inject(FormBuilder);
  form: FormGroup;

  constructor(
    public dialogRef: MatDialogRef<WarehouseDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: WarehouseDto | null
  ) {
    this.form = this.fb.group({
      name: [data?.name || '', Validators.required],
      building: [data?.building || '', Validators.required],
      street: [data?.street || '', Validators.required],
      city: [data?.city || '', Validators.required],
      state: [data?.state || '', Validators.required],
      zipCode: [data?.zipCode || '', Validators.required]
    });
  }

  submit() {
    if (this.form.valid) {
      this.dialogRef.close(this.form.value);
    }
  }
}