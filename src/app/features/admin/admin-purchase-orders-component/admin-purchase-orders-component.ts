import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GenericTableComponent } from '../../../shared/components/generic-table/generic-table.component';
import { TableColumn } from '../../../shared/models/table-column.model';
import { SidebarComponent } from '../../../shared/components/side-bar/side-bar';
import { GenericFormComponent } from '../../../shared/components/generic-form/generic-form.component';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { FormField } from '../../../shared/models/form-field.model';
import { PurchaseOrderService } from './service/purchase-order-service';
import { SupplierService } from '../admin-suppliers-component/service/supplier-service';
import { ToastService } from '../../../shared/services/toast.service';

@Component({
  selector: 'app-admin-purchase-orders',
  standalone: true,
  imports: [CommonModule, GenericTableComponent, SidebarComponent, GenericFormComponent, ConfirmDialogComponent],
  templateUrl: './admin-purchase-orders-component.html',
  styleUrl: './admin-purchase-orders-component.css',
})
export class AdminPurchaseOrdersComponent implements OnInit {
  purchaseOrders: any[] = [];
  suppliers: any[] = [];
  currentOrder: any = null;
  showAddForm = false;
  showEditModal = false;
  showDeleteModal = false;

  // Pagination
  currentPage = 0;
  pageSize = 10;
  totalElements = 0;
  totalPages = 0;

  purchaseOrderColumns: TableColumn[] = [
    { key: 'id', label: 'ID', sortable: true },
    { key: 'supplierName', label: 'Supplier', sortable: true },
    {
      key: 'status', label: 'Status', type: 'badge', badgeClass: (s: string) => {
        switch (s) {
          case 'APPROVED': return 'bg-primary';
          case 'RECEIVED': return 'bg-success';
          default: return 'bg-secondary';
        }
      }
    },
    { key: 'createdAt', label: 'Created At', sortable: true },
    { key: 'actions', label: 'Actions', type: 'actions' }
  ];

  purchaseOrderFields: FormField<any>[] = [];

  constructor(
    private purchaseOrderService: PurchaseOrderService,
    private supplierService: SupplierService,
    private toastService: ToastService
  ) { }

  ngOnInit(): void {
    this.loadSuppliers();
    this.loadPurchaseOrders();
  }

  loadSuppliers() {
    this.supplierService.getAll(0, 100).subscribe({
      next: (res: any) => {
        this.suppliers = Array.isArray(res.content) ? res.content : (Array.isArray(res) ? res : []);
        this.buildFormFields();
      },
      error: (err: any) => console.error('Error loading suppliers:', err)
    });
  }

  buildFormFields() {
    const supplierOptions = this.suppliers.map((s: any) => ({ label: s.name, value: s.id }));

    this.purchaseOrderFields = [
      { key: 'supplierId', label: 'Supplier', controlType: 'select', required: true, options: supplierOptions },
      { key: 'orderId', label: 'Order ID (Optional)', controlType: 'number', placeholder: 'Link to existing order' }
    ];
  }

  loadPurchaseOrders() {
    this.purchaseOrderService.getAll(this.currentPage, this.pageSize).subscribe({
      next: (res: any) => {
        if (res && res.content) {
          this.purchaseOrders = res.content;
          this.totalElements = res.totalElements;
          this.totalPages = res.totalPages;
        } else {
          this.purchaseOrders = res || [];
          this.totalElements = this.purchaseOrders.length;
          this.totalPages = 1;
        }
      },
      error: (err: any) => { this.toastService.error('Error loading purchase orders: ' + (err.error?.message || err.message)); },
    });
  }

  onPageChange(page: number) {
    this.currentPage = page;
    this.loadPurchaseOrders();
  }

  onPageSizeChange(size: number) {
    this.pageSize = size;
    this.currentPage = 0;
    this.loadPurchaseOrders();
  }

  onTableAction(event: { type: string, item: any }) {
    if (event.type === 'edit') { this.currentOrder = { ...event.item }; this.showEditModal = true; }
    else if (event.type === 'delete') { this.currentOrder = event.item; this.showDeleteModal = true; }
  }

  onFormSubmit(formData: any) {
    if (this.currentOrder) {
      this.purchaseOrderService.updateStatus(this.currentOrder.id, formData.status || 'APPROVED').subscribe({
        next: () => { this.closeModals(); this.loadPurchaseOrders(); this.toastService.success('Purchase order updated successfully!'); },
        error: (err: any) => { this.toastService.error('Error updating purchase order: ' + (err.error?.message || err.message)); }
      });
    } else {
      this.purchaseOrderService.create(formData).subscribe({
        next: () => { this.closeModals(); this.loadPurchaseOrders(); this.toastService.success('Purchase order created successfully!'); },
        error: (err: any) => { this.toastService.error('Error creating purchase order: ' + (err.error?.message || err.message)); }
      });
    }
  }

  onDeleteConfirm() {
    if (this.currentOrder) {
      this.purchaseOrderService.delete(this.currentOrder.id).subscribe({
        next: () => { this.closeModals(); this.loadPurchaseOrders(); this.toastService.success('Purchase order deleted successfully!'); },
        error: (err: any) => { this.toastService.error('Error deleting purchase order: ' + (err.error?.message || err.message)); },
      });
    }
  }

  toggleAddForm() { this.showAddForm = !this.showAddForm; this.currentOrder = null; }
  closeModals() { this.showEditModal = false; this.showDeleteModal = false; this.showAddForm = false; this.currentOrder = null; }
}
