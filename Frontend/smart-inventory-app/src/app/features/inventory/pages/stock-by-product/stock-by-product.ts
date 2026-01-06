import { Component, inject, signal, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ProductService } from '../../../../core/services/product';
import { StockService } from '../../../../core/services/stock';
import { ProductDto } from '../../../admin/interfaces/ProductDto';
import { StockDto } from '../../../admin/interfaces/StockDtos';
import { AddStockDialogComponent } from '../../containers/add-stock-dialogue/add-stock-dialogue';
import { AddWarehouseStockDialogComponent } from '../add-warehouse-stock-dialogue/add-warehouse-stock-dialogue';


@Component({
  selector: 'app-inventory-by-product',
  standalone: true,
  imports: [
    CommonModule, MatTableModule, MatPaginatorModule, MatSortModule,
    MatFormFieldModule, MatSelectModule, MatInputModule, MatIconModule,
    MatButtonModule, MatDialogModule, MatTooltipModule
  ],
  templateUrl: './stock-by-product.html',
  styleUrl: './stock-by-product.css'
})
export class InventoryByProductPage implements OnInit {
  private stockService = inject(StockService);
  private productService = inject(ProductService);
  private dialog = inject(MatDialog);

  products = signal<ProductDto[]>([]);
  selectedProductId = signal<number | null>(null);
  isLoading = signal(false);

  displayedColumns: string[] = ['warehouseName', 'quantity', 'allocatedQuantity', 'availableQuantity', 'status', 'actions'];
  dataSource = new MatTableDataSource<StockDto>([]);

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  ngOnInit() {
    this.productService.getAllProducts().subscribe(data => this.products.set(data));
  }

  onProductChange(productId: number) {
    this.selectedProductId.set(productId);
    this.loadStock(productId);
  }

  loadStock(id: number) {
    this.isLoading.set(true);
    this.stockService.getByProduct(id).subscribe({
      next: (data) => {
        this.dataSource.data = data;
        this.dataSource.paginator = this.paginator;
        this.dataSource.sort = this.sort;
        this.isLoading.set(false);
      },
      error: () => this.isLoading.set(false)
    });
  }
  openAddToWarehouse() {
    const product = this.products().find(p => p.productId === this.selectedProductId());
    
    const dialogRef = this.dialog.open(AddWarehouseStockDialogComponent, {
      width: '450px',
      data: { 
        productId: this.selectedProductId(),
        productName: product?.name 
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.stockService.addStock(result).subscribe({
          next: () => {
            // Refresh the table for this product
            this.loadStock(this.selectedProductId()!);
          }
        });
      }
    });
  }

  openAddStockDialog(stock: StockDto) {
    const dialogRef = this.dialog.open(AddStockDialogComponent, {
      width: '400px',
      data: { 
        productId: stock.productId, 
        productName: stock.productName,
        warehouseId: stock.warehouseId,
        warehouseName: stock.warehouseName
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result && this.selectedProductId()) {
        this.loadStock(this.selectedProductId()!);
      }
    });
  }

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();
  }
}