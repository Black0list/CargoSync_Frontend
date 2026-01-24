import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth-service';

@Component({
    selector: 'app-dashboard-entry',
    standalone: true,
    template: ''
})
export class DashboardEntryComponent implements OnInit {
    constructor(private authService: AuthService, private router: Router) { }

    ngOnInit() {
        if (this.authService.hasAnyRole(['ADMIN'])) {
            this.router.navigate(['/admin/dashboard']);
        } else if (this.authService.hasAnyRole(['WAREHOUSE_MANAGER'])) {
            this.router.navigate(['/admin/manager-dashboard']);
        } else {
            this.router.navigate(['/home']);
        }
    }
}
