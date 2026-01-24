import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Observable } from 'rxjs';
import { AuthService } from '../../core/services/auth-service';

export interface CartItem {
    id: number;
    name: string;
    price: number;
    quantity: number;
    imageUrl?: string;
    warehouseId: number;
}

@Injectable({
    providedIn: 'root'
})
export class CartService {
    private readonly API_URL = `${environment.apiUrl}/sales-orders`;

    // Sidebar visibility state
    readonly isOpen = signal(false);

    // Cart Data
    readonly cartItems = signal<CartItem[]>([]);

    // Computed totals
    readonly totalItems = computed(() => this.cartItems().reduce((acc, item) => acc + item.quantity, 0));
    readonly totalPrice = computed(() => this.cartItems().reduce((acc, item) => acc + (item.price * item.quantity), 0));

    constructor(
        private http: HttpClient,
        private authService: AuthService
    ) {
        this.loadCart();
    }

    private saveCart() {
        localStorage.setItem('cart', JSON.stringify(this.cartItems()));
    }

    private loadCart() {
        const saved = localStorage.getItem('cart');
        if (saved) {
            try {
                this.cartItems.set(JSON.parse(saved));
            } catch (e) {
                console.error('Error loading cart from localStorage', e);
            }
        }
    }

    toggleSidebar() {
        this.isOpen.update(v => !v);
    }

    openSidebar() {
        this.isOpen.set(true);
    }

    closeSidebar() {
        this.isOpen.set(false);
    }

    addToCart(product: any) {
        this.cartItems.update(items => {
            const existing = items.find(i => i.id === product.id);
            if (existing) {
                return items.map(i => i.id === existing.id ? { ...i, quantity: i.quantity + 1 } : i);
            }
            return [...items, {
                id: product.id,
                name: product.name,
                price: product.price,
                quantity: 1,
                imageUrl: product.imageUrls?.[0],
                warehouseId: product.warehouseId
            }];
        });
        this.saveCart();
        this.openSidebar();
    }

    removeFromCart(itemId: number) {
        this.cartItems.update(items => items.filter(i => i.id !== itemId));
        this.saveCart();
    }

    updateQuantity(itemId: number, quantity: number) {
        if (quantity <= 0) {
            this.removeFromCart(itemId);
            return;
        }
        this.cartItems.update(items =>
            items.map(i => i.id === itemId ? { ...i, quantity } : i)
        );
        this.saveCart();
    }

    clearCart() {
        this.cartItems.set([]);
        this.saveCart();
    }

    checkout(shippingData: { country: string; city: string; street: string; zip: string }): Observable<any> {
        // SECURITY: Get ID from in-memory AuthService, not localStorage
        const clientId = this.authService.getUserId();

        // Requirements: Warehouse must be got from the product
        const warehouseId = this.cartItems().length > 0 ? this.cartItems()[0].warehouseId : null;

        const lines = this.cartItems().map(item => ({
            productId: item.id,
            qtyOrdered: item.quantity,
            price: item.price
        }));

        const salesOrderData = {
            clientId: clientId,
            warehouseId: warehouseId,
            country: shippingData.country,
            city: shippingData.city,
            street: shippingData.street,
            zip: shippingData.zip,
            lines: lines
        };

        console.log("Order Data Payload:", salesOrderData);

        return this.http.post(this.API_URL, salesOrderData);
    }
}
