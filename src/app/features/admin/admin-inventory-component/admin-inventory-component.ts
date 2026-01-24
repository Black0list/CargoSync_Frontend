import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GenericTableComponent } from '../../../shared/components/generic-table/generic-table.component';
import { TableColumn } from '../../../shared/models/table-column.model';
import { SidebarComponent } from '../../../shared/components/side-bar/side-bar';
import { GenericFormComponent } from '../../../shared/components/generic-form/generic-form.component';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { FormField } from '../../../shared/models/form-field.model';
import { InventoryService } from './service/inventory-service';
import { ProductService } from '../../public/products/services/product-service';
import { WarehouseService } from '../warehouses/services/warehouse.service';
import { ToastService } from '../../../shared/services/toast.service';
import { AuthService } from '../../../core/services/auth-service';

@Component({
    selector: 'app-admin-inventory',
    standalone: true,
    imports: [CommonModule, GenericTableComponent, SidebarComponent, GenericFormComponent, ConfirmDialogComponent],
    templateUrl: './admin-inventory-component.html',
    styleUrl: './admin-inventory-component.css',
})
export class AdminInventoryComponent implements OnInit {
    inventories: any[] = [];
    products: any[] = [];
    warehouses: any[] = [];
    showAddForm = false;
    showEditModal = false;
    showDeleteModal = false;
    currentInventory: any = null;
    isManager = false;

    // Pagination
    currentPage = 0;
    pageSize = 10;
    totalElements = 0;
    totalPages = 0;

    inventoryColumns: TableColumn[] = [
        { key: 'id', label: 'ID', sortable: true },
        { key: 'warehouseName', label: 'Warehouse', sortable: true },
        { key: 'productName', label: 'Product', sortable: true },
        { key: 'qtyOnHand', label: 'Qty On Hand', sortable: true },
        { key: 'qtyReserved', label: 'Qty Reserved', sortable: true },
        { key: 'actions', label: 'Actions', type: 'actions' }
    ];

    inventoryFields: FormField<any>[] = [];

    constructor(
        private inventoryService: InventoryService,
        private productService: ProductService,
        private warehouseService: WarehouseService,
        private toastService: ToastService,
        private authService: AuthService
    ) { }

    ngOnInit(): void {
        this.isManager = this.authService.hasAnyRole(['WAREHOUSE_MANAGER']) && !this.authService.hasAnyRole(['ADMIN']);
        this.loadProducts();
        this.loadWarehouses();
        this.loadInventories();
    }

    loadProducts() {
        this.productService.getAll(0, 100).subscribe({
            next: (res: any) => {
                this.products = Array.isArray(res.content) ? res.content : (Array.isArray(res) ? res : []);
                this.buildFormFields();
            },
            error: (err: any) => console.error('Error loading products:', err)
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
        const productOptions = this.products.map((p: any) => ({ label: p.name, value: p.id }));
        const warehouseOptions = this.warehouses.map((w: any) => ({ label: w.name, value: w.id }));

        this.inventoryFields = [
            { key: 'warehouseId', label: 'Warehouse', controlType: 'select', required: true, options: warehouseOptions },
            { key: 'productId', label: 'Product', controlType: 'select', required: true, options: productOptions },
            { key: 'qtyOnHand', label: 'Qty On Hand', controlType: 'number', required: true, placeholder: '0' },
            { key: 'qtyReserved', label: 'Qty Reserved', controlType: 'number', required: true, placeholder: '0' }
        ];
    }

    loadInventories() {
        const isManager = this.authService.hasAnyRole(['WAREHOUSE_MANAGER']) && !this.authService.hasAnyRole(['ADMIN']);
        const req = isManager
            ? this.inventoryService.getManaged(this.currentPage, this.pageSize)
            : this.inventoryService.getAll(this.currentPage, this.pageSize);

        req.subscribe({
            next: (res: any) => {
                if (res && res.content) {
                    this.inventories = res.content;
                    this.totalElements = res.totalElements;
                    this.totalPages = res.totalPages;
                } else {
                    this.inventories = res || [];
                    this.totalElements = this.inventories.length;
                    this.totalPages = 1;
                }

                if (isManager) {
                    this.inventoryColumns = this.inventoryColumns.filter(c => c.key !== 'actions');
                }
            },
            error: (err: any) => { this.toastService.error('Error loading inventories: ' + (err.error?.message || err.message)); },
        });
    }

    onPageChange(page: number) {
        this.currentPage = page;
        this.loadInventories();
    }

    onPageSizeChange(size: number) {
        this.pageSize = size;
        this.currentPage = 0;
        this.loadInventories();
    }

    onTableAction(event: { type: string, item: any }) {
        if (event.type === 'edit') {
            this.currentInventory = { ...event.item };
            this.showEditModal = true;
        } else if (event.type === 'delete') {
            this.currentInventory = event.item;
            this.showDeleteModal = true;
        }
    }

    onFormSubmit(formData: any) {
        if (this.currentInventory) {
            this.inventoryService.update(this.currentInventory.id, formData).subscribe({
                next: () => {
                    this.closeModals();
                    this.loadInventories();
                    this.toastService.success('Inventory updated successfully!');
                },
                error: (err: any) => { this.toastService.error('Error updating inventory: ' + (err.error?.message || err.message)); }
            });
        } else {
            this.inventoryService.create(formData).subscribe({
                next: () => {
                    this.closeModals();
                    this.loadInventories();
                    this.toastService.success('Inventory created successfully!');
                },
                error: (err: any) => { this.toastService.error('Error creating inventory: ' + (err.error?.message || err.message)); }
            });
        }
    }

    onDeleteConfirm() {
        if (this.currentInventory) {
            this.inventoryService.delete(this.currentInventory.id).subscribe({
                next: () => {
                    this.closeModals();
                    this.loadInventories();
                    this.toastService.success('Inventory deleted successfully!');
                },
                error: (err: any) => { this.toastService.error('Error deleting inventory: ' + (err.error?.message || err.message)); },
            });
        }
    }

    toggleAddForm() { this.showAddForm = !this.showAddForm; this.currentInventory = null; }
    closeModals() { this.showEditModal = false; this.showDeleteModal = false; this.showAddForm = false; this.currentInventory = null; }
}
