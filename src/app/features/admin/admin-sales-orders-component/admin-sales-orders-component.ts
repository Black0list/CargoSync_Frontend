import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GenericTableComponent } from '../../../shared/components/generic-table/generic-table.component';
import { TableColumn } from '../../../shared/models/table-column.model';
import { SidebarComponent } from '../../../shared/components/side-bar/side-bar';
import { GenericFormComponent } from '../../../shared/components/generic-form/generic-form.component';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { FormField } from '../../../shared/models/form-field.model';
import { SalesOrderService } from './service/sales-order-service';
import { UserService } from '../admin-users-component/service/user-service';
import { WarehouseService } from '../warehouses/services/warehouse.service';
import { ToastService } from '../../../shared/services/toast.service';
import { AuthService } from '../../../core/services/auth-service';

@Component({
    selector: 'app-admin-sales-orders',
    standalone: true,
    imports: [CommonModule, GenericTableComponent, SidebarComponent, GenericFormComponent, ConfirmDialogComponent],
    templateUrl: './admin-sales-orders-component.html',
    styleUrl: './admin-sales-orders-component.css',
})
export class AdminSalesOrdersComponent implements OnInit {
    salesOrders: any[] = [];
    users: any[] = [];
    warehouses: any[] = [];
    currentOrder: any = null;
    showAddForm = false;
    showEditModal = false;
    showDeleteModal = false;
    isManager = false;

    // Pagination
    currentPage = 0;
    pageSize = 10;
    totalElements = 0;
    totalPages = 0;

    salesOrderColumns: TableColumn[] = [
        { key: 'id', label: 'ID', sortable: true },
        { key: 'clientName', label: 'Client', sortable: true },
        { key: 'warehouseName', label: 'Warehouse', sortable: true },
        {
            key: 'status', label: 'Status', type: 'badge', badgeClass: (s: string) => {
                switch (s) {
                    case 'CREATED': return 'bg-primary';
                    case 'BACKORDER': return 'bg-warning text-dark';
                    case 'RESERVED': return 'bg-info text-dark';
                    case 'SHIPPED': return 'bg-success';
                    case 'DELIVERED': return 'bg-success';
                    case 'CANCELLED': return 'bg-danger';
                    default: return 'bg-secondary';
                }
            }
        },
        { key: 'plannedDate', label: 'Planned Date', sortable: true },
        { key: 'actions', label: 'Actions', type: 'actions' }
    ];

    salesOrderFields: FormField<any>[] = [];

    constructor(
        private salesOrderService: SalesOrderService,
        private userService: UserService,
        private warehouseService: WarehouseService,
        private toastService: ToastService,
        private authService: AuthService
    ) { }

    ngOnInit(): void {
        this.isManager = this.authService.hasAnyRole(['WAREHOUSE_MANAGER']) && !this.authService.hasAnyRole(['ADMIN']);
        this.loadUsers();
        this.loadWarehouses();
        this.loadSalesOrders();
    }

    loadUsers() {
        this.userService.getAll(0, 100).subscribe({
            next: (res: any) => {
                this.users = Array.isArray(res.content) ? res.content : (Array.isArray(res) ? res : []);
                this.buildFormFields();
            },
            error: (err: any) => console.error('Error loading users:', err)
        });
    }

    loadWarehouses() {
        this.warehouseService.getAll(0, 100).subscribe({
            next: (res: any) => {
                this.warehouses = Array.isArray(res.content) ? res.content : (Array.isArray(res) ? res : []);
                this.buildFormFields();
            },
            error: (err: any) => console.error('Error loading warehouses:', err)
        });
    }

    buildFormFields() {
        const clientOptions = this.users.filter((u: any) => u.role === 'CLIENT').map((u: any) => ({ label: u.name, value: u.id }));
        const warehouseOptions = this.warehouses.map((w: any) => ({ label: w.name, value: w.id }));

        const statusOptions = this.isManager
            ? [
                { label: 'Shipped', value: 'SHIPPED' },
                { label: 'Delivered', value: 'DELIVERED' }
            ]
            : [
                { label: 'Created', value: 'CREATED' },
                { label: 'Backorder', value: 'BACKORDER' },
                { label: 'Reserved', value: 'RESERVED' },
                { label: 'Shipped', value: 'SHIPPED' },
                { label: 'Delivered', value: 'DELIVERED' },
                { label: 'Cancelled', value: 'CANCELLED' }
            ];

        this.salesOrderFields = [
            { key: 'clientId', label: 'Client', controlType: 'select', required: true, options: clientOptions },
            { key: 'warehouseId', label: 'Warehouse', controlType: 'select', required: true, options: warehouseOptions },
            { key: 'country', label: 'Country', controlType: 'text', required: true, placeholder: 'Enter country' },
            { key: 'city', label: 'City', controlType: 'text', required: true, placeholder: 'Enter city' },
            { key: 'street', label: 'Street', controlType: 'text', required: true, placeholder: 'Enter street' },
            { key: 'zip', label: 'Zip Code', controlType: 'text', required: true, placeholder: 'Enter zip' },
            { key: 'status', label: 'Status', controlType: 'select', options: statusOptions }
        ];

        this.editStatusFields = [
            { key: 'status', label: 'Update Order Status', controlType: 'select', required: true, options: statusOptions }
        ];

        if (this.isManager) {
            this.salesOrderColumns = this.salesOrderColumns.filter(c => c.key !== 'actions' || c.key === 'actions');
            // Actually, managers need the edit action to change status.
            // But they shouldn't delete. I'll handle delete button visibility in the template if I can, 
            // or just let it fail in backend or hide "delete" type action.
        }
    }

    editStatusFields: FormField<any>[] = [];

    loadSalesOrders() {
        const req = this.isManager
            ? this.salesOrderService.getManaged(this.currentPage, this.pageSize)
            : this.salesOrderService.getAll(this.currentPage, this.pageSize);

        req.subscribe({
            next: (res: any) => {
                if (res && res.content) {
                    this.salesOrders = res.content;
                    this.totalElements = res.totalElements;
                    this.totalPages = res.totalPages;
                } else {
                    this.salesOrders = res || [];
                    this.totalElements = this.salesOrders.length;
                    this.totalPages = 1;
                }
            },
            error: (err: any) => { this.toastService.error('Error loading sales orders: ' + (err.error?.message || err.message)); },
        });
    }

    onPageChange(page: number) {
        this.currentPage = page;
        this.loadSalesOrders();
    }

    onPageSizeChange(size: number) {
        this.pageSize = size;
        this.currentPage = 0;
        this.loadSalesOrders();
    }

    onTableAction(event: { type: string, item: any }) {
        if (event.type === 'edit') { this.currentOrder = { ...event.item }; this.showEditModal = true; }
        else if (event.type === 'delete') { this.currentOrder = event.item; this.showDeleteModal = true; }
    }

    onFormSubmit(formData: any) {
        if (this.currentOrder) {
            // Update ONLY status
            this.salesOrderService.updateStatus(this.currentOrder.id, formData.status).subscribe({
                next: (res: any) => {
                    this.closeModals();
                    this.loadSalesOrders();
                    this.toastService.success('Order status updated successfully!');
                    if (res.warnings && res.warnings.length > 0) {
                        res.warnings.forEach((w: string) => this.toastService.info(w));
                    }
                },
                error: (err: any) => { this.toastService.error('Error updating status: ' + (err.error?.message || err.message)); }
            });
        } else {
            this.salesOrderService.create(formData).subscribe({
                next: () => {
                    this.closeModals();
                    this.loadSalesOrders();
                    this.toastService.success('Sales order created successfully!');
                },
                error: (err: any) => { this.toastService.error('Error creating sales order: ' + (err.error?.message || err.message)); }
            });
        }
    }

    onDeleteConfirm() {
        if (this.currentOrder) {
            this.salesOrderService.delete(this.currentOrder.id).subscribe({
                next: () => {
                    this.closeModals();
                    this.loadSalesOrders();
                    this.toastService.success('Sales order deleted successfully!');
                },
                error: (err: any) => { this.toastService.error('Error deleting sales order: ' + (err.error?.message || err.message)); },
            });
        }
    }

    toggleAddForm() { this.showAddForm = !this.showAddForm; this.currentOrder = null; }
    closeModals() { this.showEditModal = false; this.showDeleteModal = false; this.showAddForm = false; this.currentOrder = null; }
}
