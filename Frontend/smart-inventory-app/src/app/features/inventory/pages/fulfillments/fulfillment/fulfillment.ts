import { Component, inject, OnInit, ViewChild, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSelectModule } from '@angular/material/select';
import { OrderDto } from '../../../interfaces/OrderDto';
import { OrderService } from '../../../../../core/services/order';
import { OrderDetailsDialog } from '../order-detials-dialogue/order-detials-dialogue';

@Component({
  selector: 'app-fulfillment',
  standalone: true,
  imports: [
    CommonModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatButtonModule,
    MatDialogModule,
    MatSelectModule
  ],
  templateUrl: './fulfillment.html',
  styleUrl: './fulfillment.css'
})
export class FulfillmentPage implements OnInit {
  private orderService = inject(OrderService);
  private dialog = inject(MatDialog);

  displayedColumns: string[] = ['orderId', 'orderDate', 'customerName', 'totalAmount', 'orderStatus', 'actions'];
  dataSource = new MatTableDataSource<OrderDto>([]);
  isLoading = signal(true);

  statusFilters = ['All', 'New', 'Approved', 'Packed', 'Shipped', 'Rejected', 'Cancelled'];
  selectedStatus = signal('All');
  currentSearchValue = signal('');

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  ngOnInit() {
    this.dataSource.filterPredicate = (data: OrderDto, filter: string) => {
      const filterObj = JSON.parse(filter);

      const statusMatch = filterObj.status === 'All' ||
        data.orderStatus.toLowerCase() === filterObj.status.toLowerCase();

      const searchMatch = data.customerName.toLowerCase().includes(filterObj.search) ||
        data.orderId.toString().includes(filterObj.search);

      return statusMatch && searchMatch;
    };
    this.loadOrders();
  }

  loadOrders() {
    this.orderService.getAllOrders().subscribe({
      next: (orders) => {
        this.dataSource.data = orders;
        this.dataSource.paginator = this.paginator;
        this.dataSource.sort = this.sort;
        this.isLoading.set(false);
      },
      error: () => this.isLoading.set(false)
    });
  }

  openDetails(order: OrderDto) {
    const dialogRef = this.dialog.open(OrderDetailsDialog, {
      width: '800px',
      data: { order }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) this.loadOrders();
    });
  }

  onFilterChange() {
    const filterValues = {
      status: this.selectedStatus(),
      search: this.currentSearchValue().toLowerCase().trim()
    };
    this.dataSource.filter = JSON.stringify(filterValues);
  }

  applyFilter(event: Event) {
    const value = (event.target as HTMLInputElement).value;
    this.currentSearchValue.set(value);
    this.onFilterChange();
  }

  onStatusFilter(status: string) {
    this.selectedStatus.set(status);
    this.onFilterChange();
  }
}