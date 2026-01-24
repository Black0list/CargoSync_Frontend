import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GenericTableComponent } from '../../../shared/components/generic-table/generic-table.component';
import { TableColumn } from '../../../shared/models/table-column.model';
import { SidebarComponent } from '../../../shared/components/side-bar/side-bar';
import { GenericFormComponent } from '../../../shared/components/generic-form/generic-form.component';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { FormField } from '../../../shared/models/form-field.model';
import { CategoryService } from './service/category-service';
import { ToastService } from '../../../shared/services/toast.service';

@Component({
  selector: 'app-admin-categories-component',
  standalone: true,
  imports: [CommonModule, GenericTableComponent, SidebarComponent, GenericFormComponent, ConfirmDialogComponent],
  templateUrl: './admin-categories-component.html',
  styleUrl: './admin-categories-component.css',
})
export class AdminCategoriesComponent implements OnInit {
  categories: any[] = [];
  showAddForm = false;
  showEditModal = false;
  showDeleteModal = false;
  currentCategory: any = null;

  // Pagination
  currentPage = 0;
  pageSize = 10;
  totalElements = 0;
  totalPages = 0;

  categoryColumns: TableColumn[] = [
    { key: 'id', label: 'ID', sortable: true },
    { key: 'name', label: 'Name', sortable: true },
    { key: 'description', label: 'Description' },
    {
      key: 'active',
      label: 'Status',
      type: 'badge',
      badgeClass: (s: boolean) => s ? 'bg-success' : 'bg-secondary',
      transform: (value: boolean) => value ? 'Active' : 'Inactive'
    },
    { key: 'actions', label: 'Actions', type: 'actions' }
  ];

  categoryFields: FormField<any>[] = [
    { key: 'name', label: 'Category Name', controlType: 'text', required: true, placeholder: 'Enter name' },
    { key: 'description', label: 'Description', controlType: 'textarea', required: true, placeholder: 'Enter description' },
    { key: 'active', label: 'Is Active', controlType: 'checkbox', value: true }
  ];

  constructor(
    private categoryService: CategoryService,
    private toastService: ToastService
  ) { }

  ngOnInit(): void {
    this.loadCategories();
  }

  loadCategories() {
    this.categoryService.getAll(this.currentPage, this.pageSize).subscribe({
      next: (res: any) => {
        if (res && res.content) {
          this.categories = res.content;
          this.totalElements = res.totalElements;
          this.totalPages = res.totalPages;
        } else {
          this.categories = res || [];
          this.totalElements = this.categories.length;
          this.totalPages = 1;
        }
      },
      error: (err: any) => {
        this.toastService.error('Error loading categories: ' + (err.error?.message || err.message));
      },
    });
  }

  onPageChange(page: number) {
    this.currentPage = page;
    this.loadCategories();
  }

  onPageSizeChange(size: number) {
    this.pageSize = size;
    this.currentPage = 0;
    this.loadCategories();
  }

  onTableAction(event: { type: string, item: any }) {
    if (event.type === 'edit') {
      this.currentCategory = { ...event.item };
      this.showEditModal = true;
    } else if (event.type === 'delete') {
      this.currentCategory = event.item;
      this.showDeleteModal = true;
    }
  }

  onFormSubmit(formData: any) {
    if (this.currentCategory) {
      // Edit mode
      this.categoryService.update(this.currentCategory.id, formData).subscribe({
        next: () => {
          this.closeModals();
          this.loadCategories();
          this.toastService.success('Category updated successfully!');
        },
        error: (err: any) => {
          this.toastService.error('Error updating category: ' + (err.error?.message || err.message));
        }
      });
    } else {
      // Add mode
      this.categoryService.create(formData).subscribe({
        next: () => {
          this.closeModals();
          this.loadCategories();
          this.toastService.success('Category created successfully!');
        },
        error: (err: any) => {
          this.toastService.error('Error creating category: ' + (err.error?.message || err.message));
        }
      });
    }
  }

  onDeleteConfirm() {
    if (this.currentCategory) {
      this.categoryService.delete(this.currentCategory.id).subscribe({
        next: () => {
          this.closeModals();
          this.loadCategories();
          this.toastService.success('Category deleted successfully!');
        },
        error: (err: any) => {
          this.toastService.error('Error deleting category: ' + (err.error?.message || err.message));
        },
      });
    }
  }

  toggleAddForm() {
    this.showAddForm = !this.showAddForm;
    this.currentCategory = null;
  }

  closeModals() {
    this.showEditModal = false;
    this.showDeleteModal = false;
    this.showAddForm = false;
    this.currentCategory = null;
  }
}
