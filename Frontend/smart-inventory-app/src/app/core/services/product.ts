import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ProductDto } from '../../features/admin/interfaces/ProductDto';
import { CreateProductDto } from '../../features/admin/interfaces/CreateProductDto';
import { ProductStockDto } from '../../features/shop/interfaces/ProductStockDto';

@Injectable({ providedIn: 'root' })
export class ProductService {
  private http = inject(HttpClient);
  private apiUrl = 'https://localhost:7166/api/Products';

  getAllProducts(): Observable<ProductDto[]> {
    return this.http.get<ProductDto[]>(this.apiUrl);
  }

  getProductsWithStock(): Observable<ProductStockDto[]> {
  return this.http.get<ProductStockDto[]>(`${this.apiUrl}/catalog-with-stock`);
}

  updateProduct(id: number, dto: CreateProductDto): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}`, dto);
  }

  toggleProductStatus(id: number): Observable<any> {
  return this.http.put(`${this.apiUrl}/${id}/toggle-status`, {});
}

  createProduct(dto: CreateProductDto): Observable<ProductDto> {
    return this.http.post<ProductDto>(this.apiUrl, dto);
  }
}