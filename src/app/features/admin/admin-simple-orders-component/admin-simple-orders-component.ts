import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GenericTableComponent } from '../../../shared/components/generic-table/generic-table.component';
import { TableColumn } from '../../../shared/models/table-column.model';
import { SidebarComponent } from '../../../shared/components/side-bar/side-bar';
import { GenericFormComponent } from '../../../shared/components/generic-form/generic-form.component';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { FormField } from '../../../shared/models/form-field.model';
import { SimpleOrderService } from './service/simple-order-service';
import { ProductService } from '../../public/products/services/product-service';
import { PurchaseOrderService } from '../admin-purchase-orders-component/service/purchase-order-service';
import { SupplierService } from '../admin-suppliers-component/service/supplier-service';
import { ToastService } from '../../../shared/services/toast.service';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth-service';

@Component({
  selector: 'app-admin-simple-orders-component',
  standalone: true,
  imports: [CommonModule, FormsModule, GenericTableComponent, SidebarComponent, GenericFormComponent, ConfirmDialogComponent],
  templateUrl: './admin-simple-orders-component.html',
  styleUrl: './admin-simple-orders-component.css',
})
export class AdminSimpleOrdersComponent implements OnInit {
  orders: any[] = [];
  products: any[] = [];
  showAddForm = false;
  showEditModal = false;
  showDeleteModal = false;
  currentOrder: any = null;
  suppliers: any[] = [];
  showAcceptModal = false;
  selectedSupplierId: number | null = null;

  // Pagination
  currentPage = 0;
  pageSize = 10;
  totalElements = 0;
  totalPages = 0;

  customActions = [
    {
      id: 'accept',
      icon: 'bi-check-circle',
      class: 'btn-outline-success',
      title: 'Accept & Create PO',
      show: (item: any) => item.status === 'PENDING' && this.authService.hasAnyRole(['ADMIN'])
    },
    {
      id: 'deny',
      icon: 'bi-x-circle',
      class: 'btn-outline-warning',
      title: 'Deny & Cancel',
      show: (item: any) => item.status === 'PENDING' && this.authService.hasAnyRole(['ADMIN'])
    }
  ];

  orderColumns: TableColumn[] = [
    { key: 'id', label: 'ID', sortable: true },
    { key: 'type', label: 'Type', sortable: true },
    { key: 'productName', label: 'Product', sortable: true },
    { key: 'qty', label: 'Quantity' },
    {
      key: 'status', label: 'Status', type: 'badge', badgeClass: (s: string) => {
        switch (s) {
          case 'PENDING': return 'bg-warning text-dark';
          case 'PARTIALLY_FULFILLED': return 'bg-info text-dark';
          case 'FULFILLED': return 'bg-success';
          case 'CANCELLED': return 'bg-danger';
          default: return 'bg-secondary';
        }
      }
    },
    { key: 'actions', label: 'Actions', type: 'actions' }
  ];

  orderFields: FormField<any>[] = [];

  constructor(
    private orderService: SimpleOrderService,
    private productService: ProductService,
    private purchaseOrderService: PurchaseOrderService,
    private supplierService: SupplierService,
    private toastService: ToastService,
    private authService: AuthService
  ) { }

  ngOnInit(): void {
    this.loadProducts();
    this.loadSuppliers();
    this.loadOrders();
  }

  loadSuppliers() {
    this.supplierService.getAll(0, 100).subscribe({
      next: (res: any) => {
        this.suppliers = Array.isArray(res.content) ? res.content : (Array.isArray(res) ? res : []);
      },
      error: (err: any) => {
        console.error('Error loading suppliers:', err);
      }
    });
  }

  loadProducts() {
    this.productService.getAll(0, 100).subscribe({
      next: (res: any) => {
        this.products = Array.isArray(res.content) ? res.content : (Array.isArray(res) ? res : []);
        this.buildFormFields();
      },
      error: (err: any) => {
        console.error('Error loading products:', err);
      }
    });
  }

  buildFormFields() {
    const productOptions = this.products.map((p: any) => ({ label: p.name, value: p.id }));

    this.orderFields = [
      { key: 'type', label: 'Order Type', controlType: 'text', required: true, placeholder: 'e.g., SimpleOrder' },
      { key: 'productId', label: 'Product', controlType: 'select', required: true, options: productOptions },
      { key: 'qty', label: 'Quantity', controlType: 'number', required: true, placeholder: '1' },
      { key: 'extraQty', label: 'Extra Quantity', controlType: 'number', placeholder: '0' },
      {
        key: 'status', label: 'Status', controlType: 'select', options: [
          { label: 'Pending', value: 'PENDING' },
          { label: 'Partially Fulfilled', value: 'PARTIALLY_FULFILLED' },
          { label: 'Fulfilled', value: 'FULFILLED' },
          { label: 'Cancelled', value: 'CANCELLED' }
        ]
      }
    ];
  }

  loadOrders() {
    this.orderService.getAll(this.currentPage, this.pageSize).subscribe({
      next: (res: any) => {
        if (res && res.content) {
          this.orders = res.content;
          this.totalElements = res.totalElements;
          this.totalPages = res.totalPages;
        } else {
          this.orders = res || [];
          this.totalElements = this.orders.length;
          this.totalPages = 1;
        }
      },
      error: (err: any) => {
        this.toastService.error('Error loading orders: ' + (err.error?.message || err.message));
      },
    });
  }

  onPageChange(page: number) {
    this.currentPage = page;
    this.loadOrders();
  }

  onPageSizeChange(size: number) {
    this.pageSize = size;
    this.currentPage = 0;
    this.loadOrders();
  }

  onTableAction(event: { type: string, item: any }) {
    if (event.type === 'edit') {
      this.currentOrder = { ...event.item };
      this.showEditModal = true;
    } else if (event.type === 'delete') {
      this.currentOrder = event.item;
      this.showDeleteModal = true;
    } else if (event.type === 'accept') {
      this.currentOrder = event.item;
      this.showAcceptModal = true;
    } else if (event.type === 'deny') {
      this.denyOrder(event.item);
    }
  }

  confirmAccept(supplierId: number) {
    if (!this.currentOrder) return;

    this.purchaseOrderService.createFromSimpleOrder(this.currentOrder.id, supplierId).subscribe({
      next: () => {
        this.toastService.success('Purchase Order created from internal order!');
        this.loadOrders();
        this.closeModals();
      },
      error: (err) => {
        this.toastService.error('Error creating PO: ' + (err.error?.message || err.message));
      }
    });
  }

  denyOrder(item: any) {
    const updated = { ...item, status: 'CANCELLED' };
    this.orderService.update(item.id, updated).subscribe({
      next: () => {
        this.toastService.success('Internal order cancelled.');
        this.loadOrders();
      },
      error: (err) => {
        this.toastService.error('Error cancelling order: ' + (err.error?.message || err.message));
      }
    });
  }

  onFormSubmit(formData: any) {
    if (this.currentOrder) {
      this.orderService.update(this.currentOrder.id, formData).subscribe({
        next: () => {
          this.closeModals();
          this.loadOrders();
          this.toastService.success('Order updated successfully!');
        },
        error: (err: any) => {
          this.toastService.error('Error updating order: ' + (err.error?.message || err.message));
        }
      });
    } else {
      this.orderService.create(formData).subscribe({
        next: () => {
          this.closeModals();
          this.loadOrders();
          this.toastService.success('Order created successfully!');
        },
        error: (err: any) => {
          this.toastService.error('Error creating order: ' + (err.error?.message || err.message));
        }
      });
    }
  }

  onDeleteConfirm() {
    if (this.currentOrder) {
      this.orderService.delete(this.currentOrder.id).subscribe({
        next: () => {
          this.closeModals();
          this.loadOrders();
          this.toastService.success('Order deleted successfully!');
        },
        error: (err: any) => {
          this.toastService.error('Error deleting order: ' + (err.error?.message || err.message));
        },
      });
    }
  }

  toggleAddForm() {
    this.showAddForm = !this.showAddForm;
    this.currentOrder = null;
  }

  closeModals() {
    this.showEditModal = false;
    this.showDeleteModal = false;
    this.showAcceptModal = false;
    this.showAddForm = false;
    this.currentOrder = null;
    this.selectedSupplierId = null;
  }
}
