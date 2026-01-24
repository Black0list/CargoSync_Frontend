import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CartService } from '../../services/cart.service';
import { ToastService } from '../../services/toast.service';
import { AuthService } from '../../../core/services/auth-service';
import { Router } from '@angular/router';
import { switchMap, tap } from 'rxjs';

@Component({
    selector: 'app-cart-sidebar',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './cart-sidebar.component.html',
    styleUrl: './cart-sidebar.component.css'
})
export class CartSidebarComponent {
    showCheckoutForm = false;
    checkoutSuccess = false;
    isSubmitting = false;

    checkoutData = {
        country: '',
        city: '',
        street: '',
        zip: ''
    };

    constructor(
        public cartService: CartService,
        private toastService: ToastService,
        private authService: AuthService,
        private router: Router
    ) { }

    close() {
        this.cartService.closeSidebar();
        this.showCheckoutForm = false;
        this.checkoutSuccess = false;
    }

    onBackdropClick(event: MouseEvent) {
        if ((event.target as HTMLElement).classList.contains('cart-backdrop')) {
            this.close();
        }
    }

    startCheckout() {
        if (!this.authService.isAuthenticated()) {
            this.toastService.info('Please login to continue with checkout.');
            this.router.navigate(['/login']);
            this.cartService.closeSidebar();
            return;
        }

        if (this.cartService.cartItems().length === 0) {
            this.toastService.warning('Your cart is empty.');
            return;
        }

        this.showCheckoutForm = true;
    }

    submitCheckout() {
        if (!this.checkoutData.country || !this.checkoutData.city || !this.checkoutData.street || !this.checkoutData.zip) {
            this.toastService.warning('Please fill in all shipping details.');
            return;
        }

        this.isSubmitting = true;

        // Ensure we have user data from /api/me before checking out
        this.authService.getCurrentUser().pipe(
            switchMap(user => {
                if (!user) {
                    throw new Error('User session not found. Please log in again.');
                }
                return this.cartService.checkout(this.checkoutData);
            })
        ).subscribe({
            next: () => {
                this.checkoutSuccess = true;
                this.isSubmitting = false;
                this.toastService.success('Order placed successfully!');
                this.cartService.clearCart();
                setTimeout(() => {
                    this.close();
                    this.router.navigate(['/orders']);
                }, 2000);
            },
            error: (err: any) => {
                this.isSubmitting = false;
                this.toastService.error('Checkout failed: ' + (err.error?.message || err.message));
            }
        });
    }

    cancelCheckout() {
        this.showCheckoutForm = false;
    }
}
