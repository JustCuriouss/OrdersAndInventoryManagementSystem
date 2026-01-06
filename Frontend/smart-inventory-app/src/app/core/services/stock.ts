import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { StockDto, StockUpdateDto } from '../../features/admin/interfaces/StockDtos';

@Injectable({ providedIn: 'root' })
export class StockService {
  private http = inject(HttpClient);
  private apiUrl = 'https://localhost:7166/api/Stocks';

  getByWarehouse(id: number): Observable<StockDto[]> {
    return this.http.get<StockDto[]>(`${this.apiUrl}/warehouse/${id}`);
  }

  getByProduct(id: number): Observable<StockDto[]> {
    return this.http.get<StockDto[]>(`${this.apiUrl}/product/${id}`);
  }

  addStock(dto: StockUpdateDto): Observable<StockDto> {
    return this.http.post<StockDto>(`${this.apiUrl}/add`, dto);
  }
}