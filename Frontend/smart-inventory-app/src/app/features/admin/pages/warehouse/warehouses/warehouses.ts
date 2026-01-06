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
import { MatTooltipModule } from '@angular/material/tooltip';
import { WarehouseService } from '../../../../../core/services/warehouse';
import { WarehouseDto } from '../../../interfaces/WarehouseDtos';
import { WarehouseDialogComponent } from '../warehouse-form-dialogue/warehouse-form-dialogue';

@Component({
  selector: 'app-warehouses-page',
  standalone: true,
  imports: [
    CommonModule, MatTableModule, MatPaginatorModule, MatSortModule,
    MatDialogModule, MatButtonModule, MatIconModule, MatFormFieldModule, MatInputModule, MatTooltipModule
  ],
  templateUrl: './warehouses.html',
  styleUrl: './warehouses.css'
})
export class WarehousesPage implements OnInit, AfterViewInit {
  private warehouseService = inject(WarehouseService);
  private dialog = inject(MatDialog);

  displayedColumns: string[] = ['name', 'location', 'cityState', 'actions'];
  dataSource = new MatTableDataSource<WarehouseDto>([]);
  isLoading = signal(false);

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  ngOnInit() { this.loadWarehouses(); }

  ngAfterViewInit() {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
    this.dataSource.sortingDataAccessor = (item: WarehouseDto, property: string) => {
    let value: any;

    switch (property) {
      case 'name': 
        value = item.name; 
        break;
      case 'cityState': 
        value = item.city; 
        break;
      case 'location': 
        value = item.building+item.street; 
        break;
      default: 
        value = (item as any)[property];
    }

    return typeof value === 'string' ? value.toLowerCase() : value;
  };
  }

  loadWarehouses() {
    this.isLoading.set(true);
    this.warehouseService.getAll().subscribe({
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

  openDialog(warehouse?: WarehouseDto) {
    const dialogRef = this.dialog.open(WarehouseDialogComponent, {
      width: '600px',
      data: warehouse ? { ...warehouse } : null
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        if (warehouse) {
          this.warehouseService.update(warehouse.warehouseId, result).subscribe(() => this.loadWarehouses());
        } else {
          this.warehouseService.create(result).subscribe(() => this.loadWarehouses());
        }
      }
    });
  }

  deleteWarehouse(id: number) {
    if (confirm('Are you sure you want to delete this warehouse?')) {
      this.warehouseService.delete(id).subscribe({
        next: () => this.loadWarehouses(),
        error: () => alert('Error deleting warehouse.')
      });
    }
  }
}