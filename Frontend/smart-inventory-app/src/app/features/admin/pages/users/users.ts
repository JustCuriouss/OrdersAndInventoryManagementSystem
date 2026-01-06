import { Component, inject, signal, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSlideToggleModule } from '@angular/material/slide-toggle'; // Added
import { MatDialog, MatDialogModule } from '@angular/material/dialog'; // Added
import { UserService } from '../../../../core/services/user';
import { UserListDto } from '../../interfaces/UserListDto';
import { RoleEditDialogComponent } from '../role-edit-dialog/role-edit-dialog';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

@Component({
  selector: 'app-users-page',
  standalone: true,
  imports: [
    CommonModule, FormsModule, MatTableModule, MatPaginatorModule,
    MatSortModule, MatFormFieldModule, MatInputModule, MatButtonModule,
    MatIconModule, MatSlideToggleModule, MatDialogModule,MatProgressSpinnerModule
  ],
  templateUrl: './users.html',
  styleUrl: './users.css'
})
export class UsersPage implements OnInit, AfterViewInit {
  private userService = inject(UserService);
  private dialog = inject(MatDialog); // Inject Dialog

  displayedColumns: string[] = ['fullName', 'email', 'role', 'status', 'actions'];
  dataSource = new MatTableDataSource<UserListDto>([]);
  
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  availableRoles = ['Customer', 'SalesExecutive', 'Admin', 'FinanceOfficer', 'WarehouseManager'];
  isLoading = signal<boolean>(false);

  ngOnInit() {
    this.loadUsers();
  }

  ngAfterViewInit() {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  loadUsers() {
    this.isLoading.set(true);
    this.userService.getAllUsers().subscribe({
      next: (data) => {
        this.dataSource.data = data;
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error(err);
        this.isLoading.set(false);
      }
    });
  }

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();
    if (this.dataSource.paginator) this.dataSource.paginator.firstPage();
  }

  // --- NEW ROLE EDIT LOGIC (Via Dialog) ---
  openEditRoleDialog(user: UserListDto) {
    const dialogRef = this.dialog.open(RoleEditDialogComponent, {
      width: '350px',
      data: { user: user, availableRoles: this.availableRoles }
    });

    dialogRef.afterClosed().subscribe(result => {
      // Result is the selected role string, or undefined if cancelled
      if (result && result !== user.role) {
        this.updateRole(user, result);
      }
    });
  }

  updateRole(user: UserListDto, newRole: string) {
    this.userService.updateUserRole(user.id, newRole).subscribe({
      next: () => {
        // Correctly update local data reference
        const index = this.dataSource.data.findIndex(u => u.id === user.id);
        if (index !== -1) {
          // Clone the array to trigger change detection
          const updatedData = [...this.dataSource.data];
          updatedData[index] = { ...updatedData[index], role: newRole };
          this.dataSource.data = updatedData;
        }
        // Optional: Show snackbar here
      },
      error: (err) => {
        console.error('Role update failed', err);
        alert(`Failed to update role. Check console for 400 details.`);
      }
    });
  }

  // --- NEW STATUS TOGGLE LOGIC ---
  toggleStatus(user: UserListDto) {
    const isActive = user.status === 'Active';
    // Optimistically toggle UI or wait for response? Let's wait for response to be safe.
    
    const request$ = isActive 
      ? this.userService.deactivateUser(user.id)
      : this.userService.reactivateUser(user.id);

    request$.subscribe({
      next: () => {
        const index = this.dataSource.data.findIndex(u => u.id === user.id);
        if (index !== -1) {
          const updatedData = [...this.dataSource.data];
          updatedData[index] = { 
            ...updatedData[index], 
            status: isActive ? 'Disabled' : 'Active' // Ensure this string matches your backend enum
          };
          this.dataSource.data = updatedData;
        }
      },
      error: (err) => {
        console.error('Status update failed', err);
        // If using toggle, we might need to revert the toggle visually if it failed
        // For now, simpler to just alert
        alert('Failed to update status.'); 
        this.loadUsers(); // Reload to reset UI state
      }
    });
  }
}