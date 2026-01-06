import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { WarehouseDto, CreateWarehouseDto } from '../../features/admin/interfaces/WarehouseDtos';

@Injectable({ providedIn: 'root' })
export class WarehouseService {
  private http = inject(HttpClient);
  private apiUrl = 'https://localhost:7166/api/Warehouses';

  getAll(): Observable<WarehouseDto[]> {
    return this.http.get<WarehouseDto[]>(this.apiUrl);
  }

  getById(id: number): Observable<WarehouseDto> {
    return this.http.get<WarehouseDto>(`${this.apiUrl}/${id}`);
  }

  create(dto: CreateWarehouseDto): Observable<WarehouseDto> {
    return this.http.post<WarehouseDto>(this.apiUrl, dto);
  }

  update(id: number, dto: CreateWarehouseDto): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}`, dto);
  }

  delete(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }
}