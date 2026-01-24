import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { AuthService } from '../services/auth-service';
import { map, take } from 'rxjs';

export const guestGuard: CanActivateFn = (route, state) => {
    const authService = inject(AuthService);
    const router = inject(Router);

    return authService.getCurrentUser().pipe(
        take(1),
        map(user => {
            if (user) {
                switch (user.role) {
                    case 'ADMIN':
                        router.navigate(['/admin/dashboard']);
                        break;
                    case 'WAREHOUSE_MANAGER':
                        router.navigate(['/admin/managed-warehouses']);
                        break;
                    default:
                        router.navigate(['/store']);
                }
                return false;
            }
            return true;
        })
    );
};
