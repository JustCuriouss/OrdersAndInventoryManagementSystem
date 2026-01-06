import { Component, inject, signal, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { CategoryService } from '../../../../../core/services/category';
import { CategoryDto } from '../../../interfaces/CategoryDto';
import { CategoryDialogComponent } from '../category-form-dialogue/category-form-dialogue';
import {MatProgressSpinnerModule} from "@angular/material/progress-spinner";

@Component({
  selector: 'app-categories-page',
  standalone: true,
  imports: [
    CommonModule, MatTableModule, MatPaginatorModule, MatSortModule,
    MatDialogModule, MatButtonModule, MatIconModule, MatFormFieldModule, MatInputModule, MatProgressSpinnerModule
  ],
  templateUrl: './categories.html',
  styleUrls: ['./categories.css']
})
export class CategoriesPage implements OnInit, AfterViewInit {
  private categoryService = inject(CategoryService);
  private dialog = inject(MatDialog);

  displayedColumns: string[] = ['categoryId', 'name', 'actions'];
  dataSource = new MatTableDataSource<CategoryDto>([]);
  isLoading = signal(false);

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  ngOnInit() { this.loadCategories(); }

  ngAfterViewInit() {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  loadCategories() {
    this.isLoading.set(true);
    this.categoryService.getAll().subscribe({
      next: (data) => {
        this.dataSource.data = data;
        this.isLoading.set(false);
      },
      error: () => this.isLoading.set(false)
    });
  }

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();
  }

  openDialog(category?: CategoryDto) {
    const dialogRef = this.dialog.open(CategoryDialogComponent, {
      width: '400px',
      data: category ? { ...category } : { categoryId: 0, name: '' }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        if (result.categoryId > 0) {
          this.categoryService.update(result.categoryId, result).subscribe(() => this.loadCategories());
        } else {
          this.categoryService.create(result).subscribe(() => this.loadCategories());
        }
      }
    });
  }

  deleteCategory(id: number) {
    if (confirm('Are you sure you want to delete this category?')) {
      this.categoryService.delete(id).subscribe({
        next: () => this.loadCategories(),
        error: () => alert('Cannot delete category. It may be linked to existing products.')
      });
    }
  }
}