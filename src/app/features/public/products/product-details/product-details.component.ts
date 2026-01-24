import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ProductService } from '../services/product-service';
import { CartService } from '../../../../shared/services/cart.service';
import { ToastService } from '../../../../shared/services/toast.service';
import { NavBar } from '../../../../shared/components/nav-bar/nav-bar';
import { FooterComponent } from '../../../../shared/components/footer/footer.component';

@Component({
    selector: 'app-product-details',
    standalone: true,
    imports: [CommonModule, RouterLink, NavBar, FooterComponent],
    templateUrl: './product-details.component.html',
    styleUrl: './product-details.component.css'
})
export class ProductDetailsComponent implements OnInit, OnDestroy {
    product: any;
    currentImageIndex = 0;
    private carouselInterval: any;

    constructor(
        private route: ActivatedRoute,
        private productService: ProductService,
        public cartService: CartService,
        private toastService: ToastService
    ) { }

    ngOnInit(): void {
        const id = this.route.snapshot.paramMap.get('id');
        if (id) {
            this.loadProduct(Number(id));
        }
    }

    ngOnDestroy(): void {
        this.stopCarousel();
    }

    loadProduct(id: number): void {
        this.productService.getById(id).subscribe({
            next: (res) => {
                this.product = res;
                if (this.product.imageUrls && this.product.imageUrls.length > 1) {
                    this.startCarousel();
                }
            },
            error: (err) => {
                this.toastService.error('Error loading product details');
            }
        });
    }

    startCarousel(): void {
        this.carouselInterval = setInterval(() => {
            this.nextImage();
        }, 4000);
    }

    stopCarousel(): void {
        if (this.carouselInterval) {
            clearInterval(this.carouselInterval);
        }
    }

    nextImage(): void {
        if (this.product?.imageUrls) {
            this.currentImageIndex = (this.currentImageIndex + 1) % this.product.imageUrls.length;
        }
    }

    prevImage(): void {
        if (this.product?.imageUrls) {
            this.currentImageIndex = (this.currentImageIndex - 1 + this.product.imageUrls.length) % this.product.imageUrls.length;
        }
    }

    setCurrentImage(index: number): void {
        this.currentImageIndex = index;
        // Reset interval when user manually selects
        this.stopCarousel();
        this.startCarousel();
    }
}
