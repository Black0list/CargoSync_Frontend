import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class AuthService {

  private readonly API_URL = `${environment.apiUrl}/login`;

  constructor(private http: HttpClient) { }

  login(credentials: { email: string; password: string }): Observable<any> {
    return this.http.post<any>(this.API_URL, credentials).pipe(
      tap(response => {
        if (response?.accessToken) {
          localStorage.setItem('token', response.accessToken);
        }
      })
    );
  }

  register(userData: { name: string; email: string; password: string; role: string; }): Observable<any> {
    const REGISTER_API_URL = `${environment.apiUrl}/auth/register`;
    return this.http.post<any>(REGISTER_API_URL, userData);
  }

  logout(): void {
    localStorage.removeItem('token');
  }

  isAuthenticated(): boolean {
    return !!localStorage.getItem('token');
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }
}
