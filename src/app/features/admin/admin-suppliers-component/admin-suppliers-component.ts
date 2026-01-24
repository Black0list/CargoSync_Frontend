import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GenericTableComponent } from '../../../shared/components/generic-table/generic-table.component';
import { TableColumn } from '../../../shared/models/table-column.model';
import { SidebarComponent } from '../../../shared/components/side-bar/side-bar';
import { GenericFormComponent } from '../../../shared/components/generic-form/generic-form.component';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { FormField } from '../../../shared/models/form-field.model';
import { SupplierService } from './service/supplier-service';
import { ToastService } from '../../../shared/services/toast.service';

@Component({
  selector: 'app-admin-suppliers-component',
  standalone: true,
  imports: [CommonModule, GenericTableComponent, SidebarComponent, GenericFormComponent, ConfirmDialogComponent],
  templateUrl: './admin-suppliers-component.html',
  styleUrl: './admin-suppliers-component.css',
})
export class AdminSuppliersComponent implements OnInit {
  suppliers: any[] = [];
  showAddForm = false;
  showEditModal = false;
  showDeleteModal = false;
  currentSupplier: any = null;

  // Pagination
  currentPage = 0;
  pageSize = 10;
  totalElements = 0;
  totalPages = 0;

  supplierColumns: TableColumn[] = [
    { key: 'id', label: 'ID', sortable: true },
    { key: 'name', label: 'Name', sortable: true },
    { key: 'email', label: 'Email', sortable: true },
    { key: 'contact', label: 'Contact Info' },
    { key: 'actions', label: 'Actions', type: 'actions' }
  ];

  supplierFields: FormField<any>[] = [
    { key: 'name', label: 'Supplier Name', controlType: 'text', required: true, placeholder: 'Enter name' },
    { key: 'email', label: 'Email Address', controlType: 'text', required: true, placeholder: 'Enter email' },
    { key: 'contact', label: 'Contact Info', controlType: 'text', required: true, placeholder: 'Enter contact details' }
  ];

  constructor(
    private supplierService: SupplierService,
    private toastService: ToastService
  ) { }

  ngOnInit(): void {
    this.loadSuppliers();
  }

  loadSuppliers() {
    this.supplierService.getAll(this.currentPage, this.pageSize).subscribe({
      next: (res: any) => {
        if (res && res.content) {
          this.suppliers = res.content;
          this.totalElements = res.totalElements;
          this.totalPages = res.totalPages;
        } else {
          this.suppliers = res || [];
          this.totalElements = this.suppliers.length;
          this.totalPages = 1;
        }
      },
      error: (err: any) => { this.toastService.error('Error loading suppliers: ' + (err.error?.message || err.message)); },
    });
  }

  onPageChange(page: number) {
    this.currentPage = page;
    this.loadSuppliers();
  }

  onPageSizeChange(size: number) {
    this.pageSize = size;
    this.currentPage = 0;
    this.loadSuppliers();
  }

  onTableAction(event: { type: string, item: any }) {
    if (event.type === 'edit') {
      this.currentSupplier = { ...event.item };
      this.showEditModal = true;
    } else if (event.type === 'delete') {
      this.currentSupplier = event.item;
      this.showDeleteModal = true;
    }
  }

  onFormSubmit(formData: any) {
    if (this.currentSupplier) {
      // Edit mode
      this.supplierService.update(this.currentSupplier.id, formData).subscribe({
        next: () => {
          this.closeModals();
          this.loadSuppliers();
          this.toastService.success('Supplier updated successfully!');
        },
        error: (err: any) => {
          this.toastService.error('Error updating supplier: ' + (err.error?.message || err.message));
        }
      });
    } else {
      // Add mode
      this.supplierService.create(formData).subscribe({
        next: () => {
          this.closeModals();
          this.loadSuppliers();
          this.toastService.success('Supplier created successfully!');
        },
        error: (err: any) => {
          this.toastService.error('Error creating supplier: ' + (err.error?.message || err.message));
        }
      });
    }
  }

  onDeleteConfirm() {
    if (this.currentSupplier) {
      this.supplierService.delete(this.currentSupplier.id).subscribe({
        next: () => {
          this.closeModals();
          this.loadSuppliers();
          this.toastService.success('Supplier deleted successfully!');
        },
        error: (err: any) => {
          this.toastService.error('Error deleting supplier: ' + (err.error?.message || err.message));
        },
      });
    }
  }

  toggleAddForm() {
    this.showAddForm = !this.showAddForm;
    this.currentSupplier = null;
  }

  closeModals() {
    this.showEditModal = false;
    this.showDeleteModal = false;
    this.showAddForm = false;
    this.currentSupplier = null;
  }
}
