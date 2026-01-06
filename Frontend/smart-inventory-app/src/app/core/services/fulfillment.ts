import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AssignWarehouseDto } from '../../features/inventory/interfaces/AssignWarehouseDto';
import { OrderDto, RejectOrderDto } from '../../features/inventory/interfaces/OrderDto';

@Injectable({
  providedIn: 'root'
})
export class FulfillmentService {
  private http = inject(HttpClient);
  private apiUrl = 'https://localhost:7166/api/fulfillment';

  getPendingOrders(): Observable<OrderDto[]> {
    return this.http.get<OrderDto[]>(`${this.apiUrl}/pending`);
  }

  getEligibleWarehouses(orderId: number): Observable<any[]> {
  return this.http.get<any[]>(`${this.apiUrl}/orders/${orderId}/eligible-warehouses`);
}

  assignWarehouse(dto: AssignWarehouseDto): Observable<any> {
    return this.http.post(`${this.apiUrl}/assign`, dto);
  }

  autoAssign(id: number): Observable<any> {
    return this.http.post(`${this.apiUrl}/${id}/auto-assign`, {});
  }

  packOrder(id: number): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}/pack`, {});
  }

  dispatchOrder(id: number): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}/dispatch`, {});
  }

  markAsDelivered(orderId: number): Observable<any> {
    return this.http.put(`${this.apiUrl}/${orderId}/delivered`, {});
  }

  rejectOrder(id: number, dto: RejectOrderDto): Observable<any> {
    return this.http.post(`${this.apiUrl}/${id}/reject`, dto);
  }

  cancelOrder(orderId: number): Observable<any> {
  return this.http.post(`${this.apiUrl}/${orderId}/cancel`, {});
}
}