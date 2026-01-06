import { Component, OnInit, inject, signal, computed, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog } from '@angular/material/dialog';
import { InvoiceService, FinancialInvoiceDto } from '../../../../core/services/invoice';
import { InvoiceDialogComponent } from '../../../shop/pages/invoice-dialogue/invoice-dialogue';
import { InvoiceRegistryDialogComponent } from '../invoice-registry-dialogue/invoice-registry-dialogue';

@Component({
  selector: 'app-invoice-registry',
  standalone: true,
  imports: [
    CommonModule, MatTableModule, MatPaginatorModule, 
    MatSortModule, MatFormFieldModule, MatInputModule, MatIconModule
  ],
  templateUrl: './invoice-registry.html',
  styleUrl: './invoice-registry.css'
})
export class InvoiceRegistryComponent implements OnInit {
  private invoiceService = inject(InvoiceService);
  private dialog = inject(MatDialog);

  // 1. Create a primary signal to hold the raw data
  private invoicesSignal = signal<FinancialInvoiceDto[]>([]);

  dataSource = new MatTableDataSource<FinancialInvoiceDto>([]);
  displayedColumns: string[] = ['orderId', 'invoiceDate', 'customerName', 'totalAmount', 'paymentStatus'];
  isLoading = signal(true);

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  // 2. Computed signals now track the invoicesSignal
  totalRevenue = computed(() => 
    this.invoicesSignal()
      .filter(i => i.paymentStatus?.toLowerCase() === 'paid')
      .reduce((acc, curr) => acc + curr.totalAmount, 0)
  );

  pendingRevenue = computed(() => 
    this.invoicesSignal()
      .filter(i => i.paymentStatus?.toLowerCase() === 'pending')
      .reduce((acc, curr) => acc + curr.totalAmount, 0)
  );

  ngOnInit(): void {
    this.loadInvoices();
  }

  loadInvoices(): void {
    this.invoiceService.getFinanceSummary().subscribe({
      next: (data) => {
        // 3. Update the signal first
        this.invoicesSignal.set(data);
        
        // 4. Update the dataSource
        this.dataSource.data = data;
        this.dataSource.paginator = this.paginator;
        this.dataSource.sort = this.sort;
        this.isLoading.set(false);
      },
      error: () => this.isLoading.set(false)
    });
  }

  applyFilter(event: Event): void {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();
  }

  viewInvoiceDetails(row: FinancialInvoiceDto): void {
    this.invoiceService.getInvoiceByOrderId(row.orderId).subscribe({
      next: (invoice) => {
        this.dialog.open(InvoiceRegistryDialogComponent, {
          data: invoice,
          width: '550px'
        });
      }
    });
  }
}