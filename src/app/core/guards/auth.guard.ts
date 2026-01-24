import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { AuthService } from '../services/auth-service';
import { map, take } from 'rxjs';

export const authGuard: CanActivateFn = (route, state) => {
    const authService = inject(AuthService);
    const router = inject(Router);

    return authService.getCurrentUser().pipe(
        take(1),
        map(currentUser => {
            const token = authService.getToken();

            // 1. Check if authenticated
            if (!token) {
                router.navigate(['/login'], { queryParams: { returnUrl: state.url } });
                return false;
            }

            // 2. If the route has specific role requirements
            const requiredRoles = route.data['roles'] as string[];

            if (requiredRoles && requiredRoles.length > 0) {
                if (!currentUser) {
                    router.navigate(['/login'], { queryParams: { returnUrl: state.url } });
                    return false;
                }

                const hasRole = requiredRoles.some(role => currentUser.role === role);
                if (!hasRole) {
                    router.navigate(['/forbidden']);
                    return false;
                }
            }

            return true;
        })
    );
};
