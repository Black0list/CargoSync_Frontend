import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CartService } from '../../../shared/services/cart.service';
import { NavBar } from '../../../shared/components/nav-bar/nav-bar';
import { FooterComponent } from '../../../shared/components/footer/footer.component';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';
import { ToastService } from '../../../shared/services/toast.service';
import { AuthService } from '../../../core/services/auth-service';

@Component({
    selector: 'app-client-orders',
    standalone: true,
    imports: [CommonModule, NavBar, FooterComponent],
    templateUrl: './client-orders.component.html',
    styleUrl: './client-orders.component.css'
})
export class ClientOrdersComponent implements OnInit {
    orders: any[] = [];
    isLoading = true;
    expandedOrderId: number | null = null;

    constructor(
        private http: HttpClient,
        private toastService: ToastService,
        private authService: AuthService
    ) { }

    ngOnInit(): void {
        this.fetchUserAndOrders();
    }

    fetchUserAndOrders(): void {
        this.isLoading = true;
        this.authService.getCurrentUser().subscribe({
            next: (user) => {
                if (user) {
                    this.loadOrders(user.id);
                } else {
                    this.toastService.error('User session not found. Please log in.');
                    this.isLoading = false;
                }
            },
            error: () => {
                this.toastService.error('Authentication error.');
                this.isLoading = false;
            }
        });
    }

    loadOrders(clientId: number): void {
        this.http.get<any[]>(`${environment.apiUrl}/sales-orders/client/${clientId}`).subscribe({
            next: (res) => {
                this.orders = res.map(order => ({
                    ...order,
                    totalPrice: this.calculateTotal(order.lines)
                }));
                this.isLoading = false;
            },
            error: (err) => {
                this.toastService.error('Error loading orders');
                this.isLoading = false;
            }
        });
    }

    calculateTotal(lines: any[]): number {
        if (!lines) return 0;
        return lines.reduce((acc, line) => acc + (line.price * line.qtyOrdered), 0);
    }

    toggleDetails(orderId: number) {
        if (this.expandedOrderId === orderId) {
            this.expandedOrderId = null;
        } else {
            this.expandedOrderId = orderId;
        }
    }

    reserveOrder(orderId: number) {
        this.isLoading = true;
        this.http.patch<any>(`${environment.apiUrl}/sales-orders/${orderId}/status?status=RESERVED`, {}).subscribe({
            next: (res) => {
                this.toastService.success('Order reserved successfully!');

                // Show warnings if any
                if (res.warnings && res.warnings.length > 0) {
                    res.warnings.forEach((warning: string) => {
                        this.toastService.info(warning);
                    });
                }

                this.fetchUserAndOrders();
            },
            error: (err) => {
                this.toastService.error('Reservation failed: ' + (err.error?.message || err.message));
                this.isLoading = false;
            }
        });
    }

    getStatusClass(status: string): string {
        switch (status) {
            case 'CREATED': return 'bg-info';
            case 'RESERVED': return 'bg-primary';
            case 'SHIPPED': return 'bg-warning';
            case 'DELIVERED': return 'bg-success';
            case 'CANCELLED': return 'bg-danger';
            case 'BACKORDER': return 'bg-secondary';
            default: return 'bg-dark';
        }
    }
}
