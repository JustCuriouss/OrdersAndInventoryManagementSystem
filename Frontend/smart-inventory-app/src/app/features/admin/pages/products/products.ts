import { Component, inject, signal, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ProductService } from '../../../../core/services/product';
import { CreateProductDto } from '../../interfaces/CreateProductDto';
import { ProductDto } from '../../interfaces/ProductDto';
import { ProductFormDialogComponent } from '../product-form-dialogue/product-form-dialogue';
import { CategoryService } from '../../../../core/services/category';


@Component({
  selector: 'app-products-page',
  standalone: true,
  imports: [
    CommonModule, MatTableModule, MatPaginatorModule, MatSortModule,
    MatDialogModule, MatSlideToggleModule, MatButtonModule, MatIconModule,
    MatFormFieldModule, MatInputModule, MatTooltipModule
  ],
  templateUrl: './products.html',
  styleUrl: './products.css'
})
export class ProductsPage implements OnInit, AfterViewInit {
  private productService = inject(ProductService);
  private categoryService = inject(CategoryService);
  private dialog = inject(MatDialog);

  displayedColumns: string[] = [
    'sku',
    'name',
    'categoryName',
    'price',
    'reorderLevel',
    'status',
    'actions'
  ];

  dataSource = new MatTableDataSource<ProductDto>([]);
  categories = signal<any[]>([]);
  isLoading = signal(false);

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  ngOnInit() {
    this.loadProducts();
    this.loadCategories();
  }

  ngAfterViewInit() {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  loadCategories() {
    this.categoryService.getAll().subscribe({
      next: (data) => this.categories.set(data),
      error: (err) => console.error('Failed to load categories', err)
    });
  }

  loadProducts() {
    this.isLoading.set(true);
    this.productService.getAllProducts().subscribe({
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

  openProductDialog(product?: ProductDto) {
    const dialogRef = this.dialog.open(ProductFormDialogComponent, {
      width: '500px',
      data: { 
        product: product, 
        categories: this.categories() 
      }
    });

    dialogRef.afterClosed().subscribe((result: CreateProductDto) => {
      if (result) {
        if (product) {
          this.updateProduct(product.productId, result);
        } else {
          this.createProduct(result);
        }
      }
    });
  }

  private createProduct(dto: CreateProductDto) {
    this.productService.createProduct(dto).subscribe({
      next: () => {
        this.loadProducts();
      },
      error: (err) => alert('Error creating product')
    });
  }

  private updateProduct(id: number, dto: CreateProductDto) {
    this.productService.updateProduct(id, dto).subscribe({
      next: () => {
        this.loadProducts();
        alert('Product updated!');
      },
      error: (err) => alert('Error updating product')
    });
  }

  toggleProductStatus(product: ProductDto) {
    this.productService.toggleProductStatus(product.productId).subscribe({
      next: () => {
        const index = this.dataSource.data.findIndex(p => p.productId === product.productId);
        if (index !== -1) {
          const updatedData = [...this.dataSource.data];
          updatedData[index] = {
            ...updatedData[index],
            isActive: !updatedData[index].isActive
          };
          this.dataSource.data = updatedData;
        }
      },
      error: (err) => {
        console.error('Toggle failed', err);
        alert('Failed to change status.');
      }
    });
  }
}