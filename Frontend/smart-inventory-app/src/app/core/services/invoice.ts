import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface InvoiceDto {
  invoiceId: number;
  orderId: number;
  invoiceDate: string;
  totalAmount: number;
  customerName: string;
  customerEmail: string;
  paymentStatus: string;
  items: any[];
}

export interface FinancialInvoiceDto {
  orderId: number;
  invoiceDate: string;
  totalAmount: number;
  paymentStatus: string;
  customerName: string;
  customerEmail: string;
}

@Injectable({
  providedIn: 'root'
})
export class InvoiceService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiBaseUrl}/invoices`;

  generateInvoice(orderId: number): Observable<InvoiceDto> {
    return this.http.post<InvoiceDto>(`${this.apiUrl}/generate/${orderId}`, {});
  }

  getInvoiceByOrderId(orderId: number): Observable<InvoiceDto> {
    return this.http.get<InvoiceDto>(`${this.apiUrl}/order/${orderId}`);
  }

  getFinanceSummary(): Observable<FinancialInvoiceDto[]> {
    return this.http.get<FinancialInvoiceDto[]>(`${this.apiUrl}/finance-summary`);
  }

  payOrder(orderId: number): Observable<string> {
  return this.http.post(`${this.apiUrl}/pay/${orderId}`, {}, { responseType: 'text' });
}
}