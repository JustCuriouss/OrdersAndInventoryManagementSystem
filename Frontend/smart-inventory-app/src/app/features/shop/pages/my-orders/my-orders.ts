import { Component, OnInit, inject, ViewChild, AfterViewInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatTooltipModule } from '@angular/material/tooltip';
import { OrderService } from '../../../../core/services/order';
import { OrderDto } from '../../../inventory/interfaces/OrderDto';
import { MatDialog } from '@angular/material/dialog';
import { OrderDetailsDialogComponent } from '../order-details/order-details';
import { FulfillmentService } from '../../../../core/services/fulfillment';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AuthService } from '../../../../core/services/auth';
import { InvoiceDto, InvoiceService } from '../../../../core/services/invoice';
import { InvoiceDialogComponent } from '../invoice-dialogue/invoice-dialogue';
import { InvoiceRegistryDialogComponent } from '../../../finance/pages/invoice-registry-dialogue/invoice-registry-dialogue';

@Component({
  selector: 'app-my-orders',
  standalone: true,
  imports: [
    CommonModule, MatTableModule, MatPaginatorModule, MatSortModule,
    MatButtonModule, MatIconModule, MatFormFieldModule, MatInputModule, MatTooltipModule
  ],
  templateUrl: './my-orders.html',
  styleUrl: './my-orders.css'
})
export class MyOrdersComponent implements OnInit, AfterViewInit {
  private orderService = inject(OrderService);
  private fulfillmentService = inject(FulfillmentService);
  private authService = inject(AuthService);
  private invoiceService = inject(InvoiceService);
  private dialog = inject(MatDialog);
  private snackBar = inject(MatSnackBar);

  viewDetails(order: OrderDto) {
    const dialogRef = this.dialog.open(OrderDetailsDialogComponent, {
      data: order,
      width: '500px',
      panelClass: 'custom-dialog-container'
    });

    dialogRef.afterClosed().subscribe(result => {
      // result will be 'true' if cancelOrder() was called inside the dialog
      if (result === true) {
        this.loadOrders(); // This triggers a fresh API call and updates the table
      }
    });
  }

  displayedColumns: string[] = ['orderId', 'orderDate', 'totalAmount', 'orderStatus'];
  dataSource = new MatTableDataSource<OrderDto>([]);
  isLoading = signal(false);

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  ngOnInit(): void {
    this.loadOrders();
    this.setupColumns()
  }

  payNow(orderId: number, event: Event): void {
  event.stopPropagation();
  this.isLoading.set(true);

  // 1. Call the PayOrder endpoint
  this.invoiceService.payOrder(orderId).subscribe({
    next: () => {
      this.snackBar.open('✅ Payment successful!', 'Close', { duration: 3000 });

      // 2. Fetch the newly updated invoice to show the receipt
      this.invoiceService.getInvoiceByOrderId(orderId).subscribe({
        next: (invoice) => {
          this.isLoading.set(false);
          this.dialog.open(InvoiceDialogComponent, {
            data: invoice,
            width: '550px'
          });
          this.loadOrders(); // Refresh table to show "Paid" status
        },
        error: () => {
          this.isLoading.set(false);
          this.loadOrders();
        }
      });
    },
    error: (err) => {
      this.isLoading.set(false);
      this.snackBar.open('❌ Payment failed', 'Close', { duration: 3000 });
    }
  });
}

  showInvoiceDialog(invoice: InvoiceDto) {
    this.dialog.open(InvoiceRegistryDialogComponent, {
      data: invoice,
      width: '500px'
    });
  }

  setupColumns(): void {
    // Check if user has 'Customer' role
    const isCustomer = this.authService.getUserRole() === 'Customer';

    if (isCustomer) {
      // Insert Payment Status before the Actions column
      this.displayedColumns.push('paymentStatus');
    }

    // Always add actions at the end
    this.displayedColumns.push('actions');
  }

  ngAfterViewInit() {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;

    this.dataSource.sortingDataAccessor = (item: any, property: string) => {
      const value = item[property];
      return typeof value === 'string' ? value.toLowerCase() : value;
    };
  }

  loadOrders(): void {
    this.isLoading.set(true);
    this.orderService.getMyOrders().subscribe({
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

  downloadReceipt(orderId: number, event : Event): void {
    event.stopPropagation();
    this.invoiceService.getInvoiceByOrderId(orderId).subscribe({
      next: (invoice) => {
        this.dialog.open(InvoiceRegistryDialogComponent, {
          data: invoice,
          width: '500px'
        });
      }
    });
  }

  onCancelOrder(orderId: number, event?: Event): void {
    if (event) event.stopPropagation();

    if (confirm('Are you sure you want to cancel this order?')) {
      this.fulfillmentService.cancelOrder(orderId).subscribe({
        next: () => {
          this.loadOrders();
          this.snackBar.open('Order cancelled successfully', 'Close', { duration: 3000 });
        },
        error: (err) => console.error('Fulfillment error:', err)
      });
    }
  }
}