import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { FormsModule } from '@angular/forms';
import { UserListDto } from '../../interfaces/UserListDto';

@Component({
  selector: 'app-role-edit-dialog',
  standalone: true,
  imports: [MatDialogModule, MatButtonModule, MatSelectModule, MatFormFieldModule, FormsModule],
  templateUrl: 'role-edit-dialog.html',
  styleUrl: 'role-edit-dialog.css'
})
export class RoleEditDialogComponent {
  selectedRole: string;

  constructor(
    public dialogRef: MatDialogRef<RoleEditDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { user: UserListDto, availableRoles: string[] }
  ) {
    this.selectedRole = data.user.role;
  }

  onCancel(): void {
    this.dialogRef.close();
  }

  onSave(): void {
    this.dialogRef.close(this.selectedRole);
  }
}