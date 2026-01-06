import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { map, tap } from 'rxjs/operators';
import { jwtDecode } from 'jwt-decode';

import { environment } from '../../../environments/environment';
import { LoginRequest } from '../../features/auth/interfaces/login-request';
import { RegisterRequest } from '../../features/auth/interfaces/register-request';
import { User } from '../../features/auth/interfaces/user';

interface CustomJwtPayload {
  sub: string;
  role: string;
  exp: number;
  [key: string]: any;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private userSubject = new BehaviorSubject<User | null>(null);
  private readonly tokenKey = 'token';

  user$ = this.userSubject.asObservable();

  constructor(private http: HttpClient) {
    this.loadUserFromStorage();
  }

  login(request: LoginRequest): Observable<void> {
    return this.http.post<{ token: string }>(`${environment.apiBaseUrl}/auth/login`, request)
      .pipe(
        tap((response) => {
          if (response.token) {
            localStorage.setItem(this.tokenKey, response.token);
            this.setUserFromToken(response.token);
          }
        }),
        map(() => void 0)
      );
  }

  register(request: RegisterRequest): Observable<void> {
    return this.http.post<void>(`${environment.apiBaseUrl}/auth/register`, request);
  }

  logout(): void {
    localStorage.removeItem(this.tokenKey);
    this.userSubject.next(null);
  }

  private loadUserFromStorage(): void {
    const token = localStorage.getItem(this.tokenKey);
    
    if (token && !this.isTokenExpired(token)) {
      this.setUserFromToken(token);
    } else {
      // Clear storage if token is invalid or missing to stay consistent
      localStorage.removeItem(this.tokenKey);
      this.userSubject.next(null);
    }
  }

  private setUserFromToken(token: string): void {
    try {
      const decoded = jwtDecode<CustomJwtPayload>(token);
      
      const roleClaim = decoded['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] || decoded.role;
      const idClaim = decoded['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'] || decoded.sub;

      const user: User = {
        id: idClaim,
        role: roleClaim || 'Customer' 
      };

      this.userSubject.next(user);
    } catch (error) {
      console.error('Error decoding token:', error);
      this.logout();
    }
  }

  private isTokenExpired(token: string): boolean {
    try {
      const decoded = jwtDecode<CustomJwtPayload>(token);
      if (!decoded.exp) return true;
      
      // Buffer of 5 seconds to prevent race conditions during requests
      return (decoded.exp * 1000) < Date.now();
    } catch {
      return true;
    }
  }

  getUserRole(): string | null {
    const currentUser = this.userSubject.value;
    return currentUser ? currentUser.role : null;
  }

  hasRole(allowedRoles: string[]): boolean {
    const userRole = this.getUserRole();
    return userRole ? allowedRoles.includes(userRole) : false;
  }
}