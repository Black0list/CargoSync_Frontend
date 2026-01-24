import { Routes } from '@angular/router';
import { LoginComponent } from './features/auth/login/login-component';
import { HomeComponent } from './features/public/home/home-component';
import { RegisterComponent } from './features/auth/register/register-component';
import { ProductComponent } from './features/public/products/product-component';
import { Profile } from './shared/components/profile/profile';
import { authGuard } from './core/guards/auth.guard';
import { guestGuard } from './core/guards/guest.guard';
import { ForbiddenComponent } from './features/error/forbidden/forbidden.component';

import { WarehouseComponent } from './features/admin/warehouses/warehouse.component';
import { AdminDashboardComponent } from './features/admin/admin-dashboard-component/admin-dashboard-component';
import { AdminSuppliersComponent } from './features/admin/admin-suppliers-component/admin-suppliers-component';
import { AdminUsersComponent } from './features/admin/admin-users-component/admin-users-component';
import { AdminSimpleOrdersComponent } from './features/admin/admin-simple-orders-component/admin-simple-orders-component';
import { AdminPurchaseOrdersComponent } from './features/admin/admin-purchase-orders-component/admin-purchase-orders-component';
import { AdminCategoriesComponent } from './features/admin/admin-categories-component/admin-categories-component';
import { AdminProductsComponent } from './features/admin/admin-products-component/admin-products-component';
import { ManagerDashboardComponent } from './features/admin/manager-dashboard-component/manager-dashboard-component';
import { DashboardEntryComponent } from './features/admin/dashboard-entry.component';

export const routes: Routes = [
  { path: 'login', component: LoginComponent, canActivate: [guestGuard] },
  { path: 'register', component: RegisterComponent, canActivate: [guestGuard] },
  { path: 'home', component: HomeComponent },
  { path: '', redirectTo: '/home', pathMatch: 'full' },
  { path: 'profile', component: Profile, canActivate: [authGuard] },
  { path: 'forbidden', component: ForbiddenComponent },
  { path: 'store', component: ProductComponent },
  {
    path: 'product/:id',
    loadComponent: () => import('./features/public/products/product-details/product-details.component').then(m => m.ProductDetailsComponent)
  },
  {
    path: 'orders',
    loadComponent: () => import('./features/public/orders/client-orders.component').then(m => m.ClientOrdersComponent),
    canActivate: [authGuard]
  },
  {
    path: 'admin',
    canActivate: [authGuard],
    data: { roles: ['ADMIN', 'WAREHOUSE_MANAGER'] },
    children: [
      { path: '', component: DashboardEntryComponent, pathMatch: 'full' },
      { path: 'dashboard', component: AdminDashboardComponent, canActivate: [authGuard], data: { roles: ['ADMIN'] } },
      { path: 'manager-dashboard', component: ManagerDashboardComponent, canActivate: [authGuard], data: { roles: ['WAREHOUSE_MANAGER'] } },
      { path: 'users', component: AdminUsersComponent },
      { path: 'warehouses', component: WarehouseComponent },
      { path: 'managed-warehouses', component: WarehouseComponent, data: { managed: true } },
      { path: 'suppliers', component: AdminSuppliersComponent },
      { path: 'products', component: AdminProductsComponent },
      { path: 'categories', component: AdminCategoriesComponent },
      { path: 'simple-orders', component: AdminSimpleOrdersComponent },
      { path: 'purchase-orders', component: AdminPurchaseOrdersComponent },
      {
        path: 'backorders',
        loadComponent: () => import('./features/admin/admin-backorders-component/admin-backorders-component').then(m => m.AdminBackOrdersComponent)
      },
      {
        path: 'inventory',
        loadComponent: () => import('./features/admin/admin-inventory-component/admin-inventory-component').then(m => m.AdminInventoryComponent)
      },
      {
        path: 'sales-orders',
        loadComponent: () => import('./features/admin/admin-sales-orders-component/admin-sales-orders-component').then(m => m.AdminSalesOrdersComponent)
      },
      {
        path: 'shipments',
        loadComponent: () => import('./features/admin/admin-shipments-component/admin-shipments-component').then(m => m.AdminShipmentsComponent)
      }
    ]
  },
];
