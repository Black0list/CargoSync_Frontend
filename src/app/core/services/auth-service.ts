import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { map, Observable, of, tap, switchMap, catchError, shareReplay } from 'rxjs';

import { environment } from '../../../environments/environment';

export interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  active: boolean;
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {

  private readonly API_URL = `${environment.apiUrl}`;

  // State Signals - Only holding user info in memory
  readonly currentUser = signal<User | null>(null);
  private readonly _token = signal<string | null>(localStorage.getItem('token'));

  // Computed values derived from the in-memory user signal
  readonly roles = computed(() => {
    const user = this.currentUser();
    return user ? [user.role, 'GUEST'] : [];
  });

  readonly isAuthenticated = computed(() => !!this._token());

  private userRequest$: Observable<User | null> | null = null;

  constructor(private http: HttpClient, private router: Router) {
    if (this.isAuthenticated()) {
      this.refreshUser().subscribe();
    }
  }

  login(credentials: { email: string; password: string }): Observable<any> {
    return this.http.post<any>(this.API_URL + '/auth/login', credentials).pipe(
      tap((response: any) => {
        if (response?.accessToken) {
          localStorage.setItem('token', response.accessToken);
          this._token.set(response.accessToken);
          this.userRequest$ = null; // Clear cache on new login
        }
      }),
      switchMap(response => {
        if (response?.accessToken) {
          return this.refreshUser().pipe(map(() => response));
        }
        return of(response);
      })
    );
  }

  register(userData: { name: string; email: string; password: string; role: string; }): Observable<any> {
    const REGISTER_API_URL = `${environment.apiUrl}/auth/register`;
    return this.http.post<any>(REGISTER_API_URL, userData);
  }

  /**
   * Always gets current user session from /api/me.
   * Uses caching to avoid redundant calls within the same session.
   */
  getCurrentUser(): Observable<User | null> {
    if (this.currentUser()) return of(this.currentUser());
    return this.refreshUser();
  }

  /**
   * Forces a fetch from /api/me to ensure fresh data
   */
  refreshUser(): Observable<User | null> {
    const token = this.getToken();
    if (!token) {
      this.currentUser.set(null);
      return of(null);
    }

    if (!this.userRequest$) {
      this.userRequest$ = this.http.get<User>(`${this.API_URL}/me`).pipe(
        tap(user => this.currentUser.set(user)),
        catchError(err => {
          if (err.status === 401) this.logout();
          this.currentUser.set(null);
          return of(null);
        }),
        shareReplay(1)
      );
    }
    return this.userRequest$;
  }

  getRoles(): Observable<string[]> {
    return this.getCurrentUser().pipe(
      map(user => user ? [user.role, 'GUEST'] : [])
    );
  }

  hasAnyRole(roles?: string[]): boolean {
    if (!roles || roles.length === 0) return true;
    const currentRoles = this.roles();
    return roles.some(role => currentRoles.includes(role));
  }

  logout(): void {
    this.http.post(`${this.API_URL}/auth/logout`, {}).subscribe({
      next: () => this.handleLogoutSuccess(),
      error: () => this.handleLogoutSuccess() // Clear session and redirect even if backend call fails
    });
  }

  private handleLogoutSuccess(): void {
    this.clearSession();
    this.router.navigate(['/login']);
  }

  private clearSession(): void {
    localStorage.removeItem('token');
    this._token.set(null);
    this.currentUser.set(null);
    this.userRequest$ = null;
  }

  getUserName(): string | null {
    return this.currentUser()?.name || null;
  }

  getUserId(): number | null {
    return this.currentUser()?.id || null;
  }

  updateToken(newToken: string): void {
    localStorage.setItem('token', newToken);
    this._token.set(newToken);
  }

  getToken(): string | null {
    return this._token();
  }
}
