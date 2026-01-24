import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { CartService } from '../../services/cart.service';
import { AuthService } from '../../../core/services/auth-service';
import { StoreService } from '../../../features/public/products/services/store.service';
import { CategoryService } from '../../../features/admin/admin-categories-component/service/category-service';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './nav-bar.html',
  styleUrls: ['./nav-bar.css'],
})
export class NavBar implements OnInit {
  isDarkMode = false;
  categories: any[] = [];

  // Filter state
  searchQuery = '';
  selectedCategory = '';
  minPrice: number | null = null;
  maxPrice: number | null = null;

  constructor(
    public cartService: CartService,
    public authService: AuthService,
    private storeService: StoreService,
    private categoryService: CategoryService,
    private router: Router
  ) {
    this.initializeTheme();
  }

  ngOnInit() {
    this.loadCategories();
    // Sync with store service if needed
    const currentFilters = this.storeService.getFilters();
    this.searchQuery = currentFilters.query;
    this.selectedCategory = currentFilters.categoryId;
    this.minPrice = currentFilters.minPrice;
    this.maxPrice = currentFilters.maxPrice;
  }

  loadCategories() {
    this.categoryService.getAll(0, 50).subscribe({
      next: (res: any) => {
        this.categories = res.content || res;
      }
    });
  }

  onFilterChange() {
    this.storeService.setFilters({
      query: this.searchQuery,
      categoryId: this.selectedCategory,
      minPrice: this.minPrice,
      maxPrice: this.maxPrice
    });
    // Navigate to store if not already there
    if (!this.router.url.includes('/store') && !this.router.url.includes('/products')) {
      this.router.navigate(['/store']);
    }
  }

  logout() {
    this.authService.logout();
  }

  initializeTheme() {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) {
      this.isDarkMode = savedTheme === 'dark';
    } else {
      // Default to system preference
      this.isDarkMode = window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    this.applyTheme();
  }

  toggleTheme() {
    this.isDarkMode = !this.isDarkMode;
    this.applyTheme();
    localStorage.setItem('theme', this.isDarkMode ? 'dark' : 'light');
  }

  private applyTheme() {
    if (this.isDarkMode) {
      document.body.setAttribute('data-theme', 'dark');
    } else {
      document.body.removeAttribute('data-theme');
    }
  }
}
