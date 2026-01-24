import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GenericTableComponent } from '../../../shared/components/generic-table/generic-table.component';
import { TableColumn } from '../../../shared/models/table-column.model';
import { SidebarComponent } from '../../../shared/components/side-bar/side-bar';
import { GenericFormComponent } from '../../../shared/components/generic-form/generic-form.component';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { FormField } from '../../../shared/models/form-field.model';
import { UserService } from './service/user-service';
import { ToastService } from '../../../shared/services/toast.service';

@Component({
  selector: 'app-admin-users-component',
  standalone: true,
  imports: [CommonModule, GenericTableComponent, SidebarComponent, GenericFormComponent, ConfirmDialogComponent],
  templateUrl: './admin-users-component.html',
  styleUrl: './admin-users-component.css',
})
export class AdminUsersComponent implements OnInit {
  users: any[] = [];
  showAddForm = false;
  showEditModal = false;
  showDeleteModal = false;
  currentUser: any = null;
  selectedItems: any[] = [];

  // Pagination
  currentPage = 0;
  pageSize = 10;
  totalElements = 0;
  totalPages = 0;

  userColumns: TableColumn[] = [
    { key: 'id', label: 'ID', sortable: true },
    { key: 'name', label: 'Name', sortable: true },
    { key: 'email', label: 'Email', sortable: true },
    {
      key: 'role',
      label: 'Role',
      type: 'badge',
      sortable: true,
      badgeClass: (role: string) => {
        switch (role) {
          case 'ADMIN': return 'bg-danger';
          case 'WAREHOUSE_MANAGER': return 'bg-warning text-dark';
          default: return 'bg-info text-dark';
        }
      }
    },
    { key: 'active', label: 'Status', type: 'badge', badgeClass: (s: boolean) => s ? 'bg-success' : 'bg-secondary' },
    { key: 'actions', label: 'Actions', type: 'actions' }
  ];

  userFields: FormField<any>[] = [
    { key: 'name', label: 'Full Name', controlType: 'text', required: true, placeholder: 'Enter name' },
    { key: 'email', label: 'Email Address', controlType: 'text', required: true, placeholder: 'Enter email' },
    {
      key: 'role',
      label: 'Role',
      controlType: 'select',
      required: true,
      options: [
        { label: 'Admin', value: 'ADMIN' },
        { label: 'Manager', value: 'WAREHOUSE_MANAGER' },
        { label: 'Client', value: 'CLIENT' }
      ]
    },
    {
      key: 'active',
      label: 'Status',
      controlType: 'checkbox',
      value: true
    }
  ];

  constructor(
    private userService: UserService,
    private toastService: ToastService
  ) { }

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers() {
    this.userService.getAll(this.currentPage, this.pageSize).subscribe({
      next: (res: any) => {
        if (res && res.content) {
          this.users = res.content;
          this.totalElements = res.totalElements;
          this.totalPages = res.totalPages;
        } else {
          this.users = res || [];
          this.totalElements = this.users.length;
          this.totalPages = 1;
        }
      },
      error: (err: any) => {
        this.toastService.error(err.error?.message || 'Error loading users');
      },
    });
  }

  onTableAction(event: { type: string, item: any }) {
    if (event.type === 'edit') {
      this.currentUser = { ...event.item };
      this.showEditModal = true;
    } else if (event.type === 'delete') {
      this.currentUser = event.item;
      this.showDeleteModal = true;
    } else if (event.type === 'bulk-delete') {
      this.selectedItems = Array.from(event.item);
      this.showDeleteModal = true;
    }
  }

  onFormSubmit(formData: any) {
    if (this.currentUser) {
      this.userService.update(this.currentUser.id, formData).subscribe({
        next: () => {
          this.closeModals();
          this.loadUsers();
          this.toastService.success('User updated successfully!');
        },
        error: (err: any) => {
          console.error('Update error:', err);
          this.toastService.error('Error updating user: ' + (err.error?.message || err.message));
        }
      });
    } else {
      this.userService.create(formData).subscribe({
        next: () => {
          this.closeModals();
          this.loadUsers();
          this.toastService.success('User created successfully!');
        },
        error: (err: any) => {
          this.toastService.error('Error creating user: ' + (err.error?.message || err.message));
        }
      });
    }
  }

  onDeleteConfirm() {
    if (this.selectedItems.length > 0) {
      console.log('Bulk delete not yet implemented in service');
    } else if (this.currentUser) {
      this.userService.delete(this.currentUser.id).subscribe({
        next: (res: any) => {
          this.closeModals();
          this.loadUsers();
          this.toastService.success('User deleted successfully!');
        },
        error: (err: any) => {
          console.error('Delete error:', err);
          this.toastService.error('Error deleting user: ' + (err.error?.message || err.message));
        },
      });
    }
  }

  toggleAddForm() {
    this.showAddForm = !this.showAddForm;
    this.currentUser = null;
  }

  closeModals() {
    this.showEditModal = false;
    this.showDeleteModal = false;
    this.showAddForm = false;
    this.currentUser = null;
    this.selectedItems = [];
  }

  onPageChange(page: number) {
    this.currentPage = page;
    this.loadUsers();
  }

  onPageSizeChange(size: number) {
    this.pageSize = size;
    this.currentPage = 0;
    this.loadUsers();
  }
}
