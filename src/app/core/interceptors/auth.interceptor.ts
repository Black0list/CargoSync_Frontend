import { HttpRequest, HttpHandlerFn, HttpEvent, HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth-service';

export const AuthInterceptor: HttpInterceptorFn =
  (req: HttpRequest<unknown>, next: HttpHandlerFn): Observable<HttpEvent<unknown>> => {
    const authService = inject(AuthService);
    const token = authService.getToken();

    const clonedReq = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token ?? ''}`
      },
      withCredentials: true
    });

    return next(clonedReq).pipe(
      tap(event => {
        if (event instanceof HttpResponse) {
          const newToken = event.headers.get('X-New-Access-Token');
          if (newToken) {
            authService.updateToken(newToken);
          }
        }
      })
    );
  };
