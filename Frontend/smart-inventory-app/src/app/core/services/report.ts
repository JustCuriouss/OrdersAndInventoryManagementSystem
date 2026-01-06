import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface InventoryValueDto {
  categoryName: string;
  totalValue: number;
}

export interface FulfillmentStatsDto {
  pending: number;
  shipped: number;
  delivered: number;
}

export interface SalesReportDto {
  productName: string;
  quantitySold: number;
  totalRevenue: number;
}

@Injectable({
  providedIn: 'root'
})
export class ReportService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiBaseUrl}/orders`;

  getSalesReport(startDate?: string, endDate?: string, productId?: number): Observable<SalesReportDto[]> {
    let params = new HttpParams();
    if (startDate) params = params.set('startDate', startDate);
    if (endDate) params = params.set('endDate', endDate);
    if (productId) params = params.set('productId', productId.toString());

    return this.http.get<SalesReportDto[]>(`${this.apiUrl}/sales`, { params });
  }

  getTopProducts(count: number = 5): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/top-products`, {
      params: new HttpParams().set('count', count.toString())
    });
  }

  getInventoryValue(): Observable<InventoryValueDto[]> {
    return this.http.get<InventoryValueDto[]>(`${this.apiUrl}/reports/inventory-value`);
  }

  getFulfillmentStats(): Observable<FulfillmentStatsDto> {
    return this.http.get<FulfillmentStatsDto>(`${this.apiUrl}/reports/fulfillment-stats`);
  }
}