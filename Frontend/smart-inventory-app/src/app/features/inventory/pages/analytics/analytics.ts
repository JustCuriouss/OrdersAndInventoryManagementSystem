import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ReportService } from '../../../../core/services/report';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-analytics',
  standalone: true,
  imports: [CommonModule, MatTableModule, MatIconModule, MatProgressSpinnerModule],
  templateUrl: './analytics.html',
  styleUrl: './analytics.css'
})
export class AnalyticsPage implements OnInit {
  private reportService = inject(ReportService);

  salesList = signal<any[]>([]);
  topProducts = signal<any[]>([]);
  inventoryValue = signal<any[]>([]);
  fulfillmentStats = signal<any>(null);
  isLoading = signal(true);

  totalRevenue = computed(() => 
    this.salesList().reduce((acc, curr) => acc + curr.totalRevenue, 0)
  );

  totalUnits = computed(() => 
    this.salesList().reduce((acc, curr) => acc + curr.quantitySold, 0)
  );

  totalInventoryValue = computed(() => 
    this.inventoryValue().reduce((acc, curr) => acc + curr.totalValue, 0)
  );

  topProductColumns: string[] = ['productName', 'totalUnitsSold', 'totalRevenueGenerated'];

  ngOnInit() {
    this.loadData();
  }

  loadData() {
    this.isLoading.set(true);
    
    forkJoin({
      topProducts: this.reportService.getTopProducts(5),
      sales: this.reportService.getSalesReport(),
      inventory: this.reportService.getInventoryValue(),
      fulfillment: this.reportService.getFulfillmentStats()
    }).subscribe({
      next: (res) => {
        this.topProducts.set(res.topProducts);
        this.salesList.set(res.sales);
        this.inventoryValue.set(res.inventory);
        this.fulfillmentStats.set(res.fulfillment);
        this.isLoading.set(false);
      },
      error: () => this.isLoading.set(false)
    });
  }
}