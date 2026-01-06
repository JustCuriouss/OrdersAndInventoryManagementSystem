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
import { StockService } from '../../../../core/services/stock';
import { WarehouseService } from '../../../../core/services/warehouse';
import { StockDto } from '../../../admin/interfaces/StockDtos';
import { WarehouseDto } from '../../../admin/interfaces/WarehouseDtos';
import { AddStockDialogComponent } from '../../containers/add-stock-dialogue/add-stock-dialogue';
import { AddProductWarehouseDialogComponent } from '../add-product-warehouse-dialogue/add-product-warehouse-dialogue';


@Component({
  selector: 'app-stock-by-warehouse',
  standalone: true,
  imports: [
    CommonModule, MatTableModule, MatPaginatorModule, MatSortModule,
    MatFormFieldModule, MatSelectModule, MatInputModule, MatIconModule,
    MatButtonModule, MatDialogModule, MatTooltipModule
  ],
  templateUrl: './stock-by-warehouse.html',
  styleUrl: './stock-by-warehouse.css'
})
export class StockByWarehousePage implements OnInit {
  private stockService = inject(StockService);
  private warehouseService = inject(WarehouseService);
  private dialog = inject(MatDialog);

  warehouses = signal<WarehouseDto[]>([]);
  selectedWarehouseId = signal<number | null>(null);
  isLoading = signal(false);

  // Added 'actions' to the column array
  displayedColumns: string[] = ['productName', 'quantity', 'allocated', 'available', 'status', 'actions'];
  dataSource = new MatTableDataSource<StockDto>([]);

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  ngOnInit() {
    this.warehouseService.getAll().subscribe(data => this.warehouses.set(data));
  }

  onWarehouseChange(id: number) {
    this.selectedWarehouseId.set(id);
    this.loadData(id);
  }

  loadData(id: number) {
    this.isLoading.set(true);
    this.stockService.getByWarehouse(id).subscribe({
      next: (data) => {
        this.dataSource.data = data;
        this.dataSource.paginator = this.paginator;
        this.dataSource.sort = this.sort;
        this.isLoading.set(false);
      },
      error: () => this.isLoading.set(false)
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
      if (result && this.selectedWarehouseId()) {
        // Refresh the specific warehouse data
        this.loadData(this.selectedWarehouseId()!);
      }
    });
  }

  openAddNewProduct() {
  const warehouse = this.warehouses().find(w => w.warehouseId === this.selectedWarehouseId());
  
  const dialogRef = this.dialog.open(AddProductWarehouseDialogComponent, {
    width: '450px',
    data: { 
      warehouseId: this.selectedWarehouseId(),
      warehouseName: warehouse?.name 
    }
  });

  dialogRef.afterClosed().subscribe(result => {
    if (result) {
      this.stockService.addStock(result).subscribe({
        next: () => {
          this.loadData(this.selectedWarehouseId()!);
        }
      });
    }
  });
}

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();
  }
}