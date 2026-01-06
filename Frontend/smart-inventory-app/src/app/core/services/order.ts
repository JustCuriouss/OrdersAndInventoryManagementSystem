import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { OrderDto } from '../../features/inventory/interfaces/OrderDto';
import { CreateCustomerOrderDto } from '../../features/shop/interfaces/CreateCustomerOrderDto';
import { CreateGuestOrderDto } from '../../features/shop/interfaces/CreateGuestOrderDto';

@Injectable({
  providedIn: 'root'
})
export class OrderService {
  private http = inject(HttpClient);
  private apiUrl = 'https://localhost:7166/api/orders';

  getAllOrders(): Observable<OrderDto[]> {
    return this.http.get<OrderDto[]>(this.apiUrl);
  }
  placeCustomerOrder(order: CreateCustomerOrderDto): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/customer`, order);
  }

  placeGuestOrder(order: CreateGuestOrderDto): Observable<OrderDto> {
    return this.http.post<OrderDto>(`${this.apiUrl}/guest`, order);
  }

  getMyOrders(): Observable<OrderDto[]> {
    return this.http.get<OrderDto[]>(`${this.apiUrl}/my-orders`);
  }
  
}