import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WarehouseService } from './services/warehouse.service';
import { SidebarComponent } from '../../../shared/components/side-bar/side-bar';
import { GenericTableComponent } from '../../../shared/components/generic-table/generic-table.component';
import { TableColumn } from '../../../shared/models/table-column.model';
import { Router } from '@angular/router';
import { GenericFormComponent } from '../../../shared/components/generic-form/generic-form.component';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { FormField } from '../../../shared/models/form-field.model';
import { UserService } from '../admin-users-component/service/user-service';
import { ActivatedRoute } from '@angular/router';
import { ToastService } from '../../../shared/services/toast.service';
import { AuthService } from '../../../core/services/auth-service';

@Component({
  selector: 'app-warehouse',
  standalone: true,
  imports: [CommonModule, SidebarComponent, GenericTableComponent, GenericFormComponent, ConfirmDialogComponent],
  templateUrl: './warehouse.component.html',
  styleUrl: './warehouse.component.css',
})
export class WarehouseComponent implements OnInit {
  warehouses: any[] = [];
  users: any[] = [];
  showAddForm = false;
  showEditModal = false;
  showDeleteModal = false;
  currentWarehouse: any = null;
  isManagedMode = false;

  // Pagination
  currentPage = 0;
  pageSize = 10;
  totalElements = 0;
  totalPages = 0;

  warehouseColumns: TableColumn[] = [
    { key: 'id', label: 'ID', sortable: true },
    { key: 'code', label: 'Code', sortable: true },
    { key: 'name', label: 'Name', sortable: true },
    { key: 'location', label: 'Location' },
    { key: 'manager', label: 'Manager' },
    { key: 'active', label: 'Status', type: 'badge', badgeClass: (s: any) => s ? 'bg-success' : 'bg-secondary' },
    { key: 'actions', label: 'Actions', type: 'actions' }
  ];

  customActions = [
    {
      id: 'view-inventory',
      icon: 'bi-boxes',
      class: 'btn-outline-info',
      title: 'View Inventory'
    }
  ];

  displayColumns: TableColumn[] = [];

  warehouseFields: FormField<any>[] = [];

  constructor(
    private warehouseService: WarehouseService,
    private userService: UserService,
    private toastService: ToastService,
    private route: ActivatedRoute,
    private authService: AuthService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.isManagedMode = this.route.snapshot.data['managed'] === true;
    this.displayColumns = this.isManagedMode
      ? this.warehouseColumns.filter(c => c.key !== 'actions')
      : this.warehouseColumns;

    this.loadUsers();
    this.loadWarehouses();
  }

  loadUsers() {
    this.userService.getAll(0, 100).subscribe({
      next: (res: any) => {
        this.users = res.content || res;
        this.buildFormFields();
      },
      error: (err: any) => {
        console.error('Error loading users:', err);
      }
    });
  }

  buildFormFields() {
    const managerOptions = this.users
      .filter((u: any) => u.role === 'WAREHOUSE_MANAGER')
      .map((u: any) => ({ label: u.name, value: u.id }));

    this.warehouseFields = [
      { key: 'code', label: 'Code', controlType: 'text', required: true, placeholder: 'Enter code' },
      { key: 'name', label: 'Warehouse Name', controlType: 'text', required: true, placeholder: 'Enter name' },
      { key: 'location', label: 'Location', controlType: 'text', required: true, placeholder: 'Enter location' },
      { key: 'managerId', label: 'Manager', controlType: 'select', required: true, options: managerOptions },
      { key: 'active', label: 'Status', controlType: 'select', options: [{ label: 'Active', value: true }, { label: 'Inactive', value: false }] }
    ];
  }

  loadWarehouses() {
    const req = this.isManagedMode
      ? this.warehouseService.getManaged(this.currentPage, this.pageSize)
      : this.warehouseService.getAll(this.currentPage, this.pageSize);

    req.subscribe({
      next: (res: any) => {
        if (res && res.content) {
          this.warehouses = res.content;
          this.totalElements = res.totalElements;
          this.totalPages = res.totalPages;
        } else {
          this.warehouses = res || [];
          this.totalElements = this.warehouses.length;
          this.totalPages = 1;
        }
      },
      error: (err: any) => {
        this.toastService.error('Error loading warehouses: ' + (err.error?.message || err.message));
      },
    });
  }

  onPageChange(page: number) {
    this.currentPage = page;
    this.loadWarehouses();
  }

  onPageSizeChange(size: number) {
    this.pageSize = size;
    this.currentPage = 0;
    this.loadWarehouses();
  }

  onTableAction(event: { type: string, item: any }) {
    if (event.type === 'edit') {
      this.currentWarehouse = { ...event.item };
      this.showEditModal = true;
    } else if (event.type === 'delete') {
      this.currentWarehouse = event.item;
      this.showDeleteModal = true;
    } else if (event.type === 'view-inventory') {
      this.router.navigate(['/admin/inventory'], { queryParams: { warehouseId: event.item.id } });
    }
  }

  onFormSubmit(formData: any) {
    console.log(formData)
    if (this.currentWarehouse) {
      this.warehouseService.update(this.currentWarehouse.id, formData).subscribe({
        next: () => {
          this.closeModals();
          this.loadWarehouses();
          this.toastService.success('Warehouse updated successfully!');
        },
        error: (err: any) => {
          this.toastService.error('Error updating warehouse: ' + (err.error?.message || err.message));
        }
      });
    } else {
      this.warehouseService.create(formData).subscribe({
        next: () => {
          this.closeModals();
          this.loadWarehouses();
          this.toastService.success('Warehouse created successfully!');
        },
        error: (err: any) => {
          this.toastService.error('Error creating warehouse: ' + (err.error?.message || err.message));
        }
      });
    }
  }

  onDeleteConfirm() {
    if (this.currentWarehouse) {
      this.warehouseService.delete(this.currentWarehouse.id).subscribe({
        next: () => {
          this.closeModals();
          this.loadWarehouses();
          this.toastService.success('Warehouse deleted successfully!');
        },
        error: (err: any) => {
          this.toastService.error('Error deleting warehouse: ' + (err.error?.message || err.message));
        },
      });
    }
  }

  toggleAddForm() {
    this.showAddForm = !this.showAddForm;
    this.currentWarehouse = null;
  }

  closeModals() {
    this.showEditModal = false;
    this.showDeleteModal = false;
    this.showAddForm = false;
    this.currentWarehouse = null;
  }
}
