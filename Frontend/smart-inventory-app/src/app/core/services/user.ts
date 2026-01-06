import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { UserListDto } from '../../features/admin/interfaces/UserListDto';

@Injectable({
  providedIn: 'root' 
})
export class UserService {
  private http = inject(HttpClient);
  
  private apiUrl = `${environment.apiBaseUrl}/Users`; 

  getAllUsers(): Observable<UserListDto[]> {
    return this.http.get<UserListDto[]>(this.apiUrl);
  }

  updateUserRole(userId: string, newRole: string): Observable<Object> {
    const body = { role: newRole }; 
    return this.http.put(`${this.apiUrl}/${userId}/role`, body);
  }

  deactivateUser(userId: string): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/users/${userId}/deactivate`, {});
  }

  reactivateUser(userId: string): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/users/${userId}/reactivate`, {});
  }
}