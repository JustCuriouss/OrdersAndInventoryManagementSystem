import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-reason-dialog',
  standalone: true,
  imports: [CommonModule, FormsModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatButtonModule],
  templateUrl: './reason-dialogue.html',
  styles: ['.full-width { width: 100%; margin-top: 10px; }']
})
export class ReasonDialog {
  reason: string = '';
  constructor(
    public dialogRef: MatDialogRef<ReasonDialog>,
    @Inject(MAT_DIALOG_DATA) public data: { title: string, label: string }
  ) {}
  confirm() {
    this.dialogRef.close(this.reason);
  }
}