import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { ProductService } from './services/product-service';
import { CartService } from '../../../shared/services/cart.service';
import { ToastService } from '../../../shared/services/toast.service';
import { StoreService } from './services/store.service';
import { Subscription } from 'rxjs';

import { NavBar } from '../../../shared/components/nav-bar/nav-bar';
import { FooterComponent } from '../../../shared/components/footer/footer.component';

@Component({
  selector: 'app-product-component',
  standalone: true,
  imports: [CommonModule, RouterLink, NavBar, FooterComponent],
  templateUrl: './product-component.html',
  styleUrl: './product-component.css',
})
export class ProductComponent implements OnInit {
  products: any[] = [];

  // Pagination
  currentPage = 0;
  pageSize = 12;
  totalElements = 0;
  totalPages = 0;

  private filterSub?: Subscription;

  constructor(
    private productService: ProductService,
    public cartService: CartService,
    private toastService: ToastService,
    private storeService: StoreService
  ) { }

  ngOnInit(): void {
    this.filterSub = this.storeService.filters$.subscribe(() => {
      this.currentPage = 0;
      this.loadProducts();
    });
  }

  ngOnDestroy() {
    this.filterSub?.unsubscribe();
  }

  loadProducts() {
    const filters = this.storeService.getFilters();
    this.productService.getAll(this.currentPage, this.pageSize, filters).subscribe({
      next: (res: any) => {
        const data = res.content || res;
        this.products = data.filter((item: any) => item.active === true);
        this.totalElements = res.totalElements || 0;
        this.totalPages = res.totalPages || 0;
      },
      error: (err: any) => {
        this.toastService.error(err.error?.message || 'Error loading products');
      },
    });
  }

  onPageChange(page: number) {
    this.currentPage = page;
    this.loadProducts();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}
