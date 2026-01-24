import { SidebarItem } from './sidebar-menu.model';

export const SIDEBAR_MENU: SidebarItem[] = [
  // --- ADMIN ONLY ---
  {
    label: 'Dashboard',
    icon: 'bi bi-speedometer2',
    route: '/admin/dashboard',
    roles: ['ADMIN']
  },
  {
    label: 'Users',
    icon: 'bi bi-people',
    route: '/admin/users',
    roles: ['ADMIN']
  },
  {
    label: 'Warehouses',
    icon: 'bi bi-building',
    route: '/admin/warehouses',
    roles: ['ADMIN']
  },
  {
    label: 'Categories',
    icon: 'bi bi-tags',
    route: '/admin/categories',
    roles: ['ADMIN']
  },

  // --- MANAGER ONLY ---
  {
    label: 'Dashboard',
    icon: 'bi bi-speedometer2',
    route: '/admin/manager-dashboard',
    roles: ['WAREHOUSE_MANAGER']
  },
  {
    label: 'My Warehouses',
    icon: 'bi bi-building-check',
    route: '/admin/managed-warehouses',
    roles: ['WAREHOUSE_MANAGER']
  },

  // --- SHARED (Filtered by component logic) ---
  {
    label: 'Inventory',
    icon: 'bi bi-boxes',
    route: '/admin/inventory',
    roles: ['ADMIN', 'WAREHOUSE_MANAGER']
  },
  {
    label: 'Sales Orders',
    icon: 'bi bi-receipt',
    route: '/admin/sales-orders',
    roles: ['ADMIN']
  },
  {
    label: 'Simple Orders',
    icon: 'bi bi-clipboard-check',
    route: '/admin/simple-orders',
    roles: ['ADMIN', 'WAREHOUSE_MANAGER']
  },

  // --- OTHERS ---
  {
    label: 'Products',
    icon: 'bi bi-tag',
    route: '/admin/products',
    roles: ['ADMIN']
  },
  {
    label: 'Suppliers',
    icon: 'bi bi-person-badge',
    route: '/admin/suppliers',
    roles: ['ADMIN']
  },
  {
    label: 'BackOrders',
    icon: 'bi bi-arrow-repeat',
    route: '/admin/backorders',
    roles: ['ADMIN']
  },
  {
    label: 'Purchase Orders',
    icon: 'bi bi-cart-plus',
    route: '/admin/purchase-orders',
    roles: ['ADMIN']
  },
  {
    label: 'Profile',
    icon: 'bi bi-person',
    route: '/profile',
    roles: ['ADMIN', 'WAREHOUSE_MANAGER', 'CLIENT']
  }
];
