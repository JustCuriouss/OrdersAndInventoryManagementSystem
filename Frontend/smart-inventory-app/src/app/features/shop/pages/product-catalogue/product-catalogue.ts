import { CategoryService } from './../../../../core/services/category';
import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { ProductService } from '../../../../core/services/product';
import { ShopService } from '../../../../core/services/shop';
import { ProductStockDto } from '../../interfaces/ProductStockDto';
import { ProductDetailDialogComponent } from '../product-details-dialogue/product-details-dialogue';
import { CategoryDto } from '../../../admin/interfaces/CategoryDto';

@Component({
  selector: 'app-product-catalog',
  standalone: true,
  imports: [
    CommonModule, MatButtonModule, MatIconModule, MatChipsModule, 
    MatPaginatorModule, MatDialogModule, MatFormFieldModule, 
    MatInputModule, MatSelectModule
  ],
  templateUrl: './product-catalogue.html',
  styleUrl: './product-catalogue.css'
})
export class ProductCatalogComponent implements OnInit {
  private shopService = inject(ShopService);
  private productService = inject(ProductService);
  private dialog = inject(MatDialog);
  private categoryService = inject(CategoryService);

  allProducts = signal<ProductStockDto[]>([]);
  categories = signal<CategoryDto[]>([]);
  searchTerm = signal('');
  selectedCategory = signal<number | null>(null);
  isLoading = signal(true);
  
  pageSize = 8;
  currentPage = 0;

filteredProducts = computed(() => {
  return this.allProducts().filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(this.searchTerm().toLowerCase()) || 
                          p.sku.toLowerCase().includes(this.searchTerm().toLowerCase());
    
    const matchesCategory = this.selectedCategory() !== null ? 
                            p.categoryId === this.selectedCategory() : true;
                            
    return matchesSearch && matchesCategory;
  });
});

  pagedProducts = signal<ProductStockDto[]>([]);
  

  ngOnInit(): void {
  this.loadCategories(); // Get the source of truth for categories
  this.loadProducts();   // Get the product data
}

loadCategories(): void {
  this.categoryService.getAll().subscribe({
    next: (data) => this.categories.set(data),
    error: (err) => console.error(err)
  });
}

loadProducts(): void {
  this.productService.getProductsWithStock().subscribe({
    next: (data) => {
      this.allProducts.set(data);
      this.updatePage();
      this.isLoading.set(false);
    },
    error: () => this.isLoading.set(false)
  });
}
  updatePage(event?: PageEvent) {
    if (event) {
      this.pageSize = event.pageSize;
      this.currentPage = event.pageIndex;
    }
    const start = this.currentPage * this.pageSize;
    const end = start + this.pageSize;
    this.pagedProducts.set(this.filteredProducts().slice(start, end));
  }

  onSearch(event: any) {
    this.searchTerm.set(event.target.value);
    this.currentPage = 0;
    this.updatePage();
  }

  onCategoryChange(categoryId: any) {
  const id = categoryId === '' ? null : Number(categoryId);
  this.selectedCategory.set(id);
  this.currentPage = 0;
  this.updatePage();
}

  openDetails(product: ProductStockDto) {
    this.dialog.open(ProductDetailDialogComponent, {
      data: product,
      width: '600px',
      autoFocus: false
    });
  }

  getItemQuantity(productId: number): number {
    const item = this.shopService.cart().find(i => i.productId === productId);
    return item ? item.quantity : 0;
  }

  addToCart(product: ProductStockDto, event: Event): void {
    event.stopPropagation();
    if (product.stock > 0) {
      this.shopService.addToCart(product);
    }
  }

  increment(product: ProductStockDto, event: Event): void {
    event.stopPropagation();
    const currentQty = this.getItemQuantity(product.productId);
    if (currentQty < product.stock) {
      this.shopService.updateQuantity(product.productId, currentQty + 1);
    }
  }

  decrement(productId: number, event: Event): void {
    event.stopPropagation();
    const currentQty = this.getItemQuantity(productId);
    this.shopService.updateQuantity(productId, currentQty - 1);
  }
}