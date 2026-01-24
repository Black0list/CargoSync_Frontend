import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { GenericTableComponent } from '../../../shared/components/generic-table/generic-table.component';
import { TableColumn } from '../../../shared/models/table-column.model';
import { SidebarComponent } from '../../../shared/components/side-bar/side-bar';
import { GenericFormComponent } from '../../../shared/components/generic-form/generic-form.component';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { FormField } from '../../../shared/models/form-field.model';
import { BackOrderService } from './service/backorder-service';
import { ProductService } from '../../public/products/services/product-service';
import { PurchaseOrderService } from '../admin-purchase-orders-component/service/purchase-order-service';
import { SupplierService } from '../admin-suppliers-component/service/supplier-service';
import { ToastService } from '../../../shared/services/toast.service';

@Component({
    selector: 'app-admin-backorders',
    standalone: true,
    imports: [CommonModule, FormsModule, GenericTableComponent, SidebarComponent, GenericFormComponent, ConfirmDialogComponent],
    templateUrl: './admin-backorders-component.html',
    styleUrl: './admin-backorders-component.css',
})
export class AdminBackOrdersComponent implements OnInit {
    backorders: any[] = [];
    products: any[] = [];
    showAddForm = false;
    showEditModal = false;
    showDeleteModal = false;
    currentBackorder: any = null;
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
            show: (item: any) => item.status === 'PENDING'
        },
        {
            id: 'deny',
            icon: 'bi-x-circle',
            class: 'btn-outline-warning',
            title: 'Deny & Cancel',
            show: (item: any) => item.status === 'PENDING'
        }
    ];

    backorderColumns: TableColumn[] = [
        { key: 'id', label: 'ID', sortable: true },
        { key: 'type', label: 'Type', sortable: true },
        { key: 'productName', label: 'Product', sortable: true },
        { key: 'qty', label: 'Qty' },
        { key: 'extraQty', label: 'Extra Qty' },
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
        { key: 'salesOrderId', label: 'Sales Order ID' },
        { key: 'actions', label: 'Actions', type: 'actions' }
    ];

    backorderFields: FormField<any>[] = [];

    constructor(
        private backorderService: BackOrderService,
        private productService: ProductService,
        private purchaseOrderService: PurchaseOrderService,
        private supplierService: SupplierService,
        private toastService: ToastService
    ) { }

    ngOnInit(): void {
        this.loadProducts();
        this.loadSuppliers();
        this.loadBackorders();
        console.log('Suppliers loaded:', this.suppliers);
    }

    loadSuppliers() {
        this.supplierService.getAll(0, 100).subscribe({
            next: (res: any) => {
                console.log('Suppliers loaded for backorders:', res);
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

        this.backorderFields = [
            { key: 'type', label: 'Type', controlType: 'text', required: true, value: 'Backorder' },
            { key: 'productId', label: 'Product', controlType: 'select', required: true, options: productOptions },
            { key: 'qty', label: 'Quantity', controlType: 'number', required: true, placeholder: '1' },
            { key: 'extraQty', label: 'Extra Quantity', controlType: 'number', placeholder: '0' },
            {
                key: 'status', label: 'Status', controlType: 'select', required: true, options: [
                    { label: 'Pending', value: 'PENDING' },
                    { label: 'Partially Fulfilled', value: 'PARTIALLY_FULFILLED' },
                    { label: 'Fulfilled', value: 'FULFILLED' },
                    { label: 'Cancelled', value: 'CANCELLED' }
                ]
            },
            { key: 'salesOrderId', label: 'Sales Order ID', controlType: 'number', placeholder: 'Optional' }
        ];
    }

    loadBackorders() {
        this.backorderService.getAll(this.currentPage, this.pageSize).subscribe({
            next: (res: any) => {
                if (res && res.content) {
                    this.backorders = res.content;
                    this.totalElements = res.totalElements;
                    this.totalPages = res.totalPages;
                } else {
                    this.backorders = res || [];
                    this.totalElements = this.backorders.length;
                    this.totalPages = 1;
                }
            },
            error: (err: any) => {
                this.toastService.error('Error loading backorders: ' + (err.error?.message || err.message));
            },
        });
    }

    onPageChange(page: number) {
        this.currentPage = page;
        this.loadBackorders();
    }

    onPageSizeChange(size: number) {
        this.pageSize = size;
        this.currentPage = 0;
        this.loadBackorders();
    }

    onTableAction(event: { type: string, item: any }) {
        if (event.type === 'edit') {
            this.currentBackorder = { ...event.item };
            this.showEditModal = true;
        } else if (event.type === 'delete') {
            this.currentBackorder = event.item;
            this.showDeleteModal = true;
        } else if (event.type === 'accept') {
            this.currentBackorder = event.item;
            this.showAcceptModal = true;
        } else if (event.type === 'deny') {
            this.denyBackorder(event.item);
        }
    }

    confirmAccept(supplierId: number) {
        if (!this.currentBackorder) return;

        this.purchaseOrderService.createFromBackorder(this.currentBackorder.id, supplierId).subscribe({
            next: () => {
                this.toastService.success('Purchase Order created from backorder!');
                this.loadBackorders();
                this.closeModals();
            },
            error: (err) => {
                this.toastService.error('Error creating PO: ' + (err.error?.message || err.message));
            }
        });
    }

    denyBackorder(item: any) {
        this.backorderService.cancel(item.id).subscribe({
            next: () => {
                this.toastService.success('Backorder cancelled.');
                this.loadBackorders();
            },
            error: (err) => {
                this.toastService.error('Error cancelling backorder: ' + (err.error?.message || err.message));
            }
        });
    }

    onFormSubmit(formData: any) {
        if (this.currentBackorder) {
            this.backorderService.update(this.currentBackorder.id, formData).subscribe({
                next: () => {
                    this.closeModals();
                    this.loadBackorders();
                    this.toastService.success('Backorder updated successfully!');
                },
                error: (err: any) => {
                    this.toastService.error('Error updating backorder: ' + (err.error?.message || err.message));
                }
            });
        } else {
            this.backorderService.create(formData).subscribe({
                next: () => {
                    this.closeModals();
                    this.loadBackorders();
                    this.toastService.success('Backorder created successfully!');
                },
                error: (err: any) => {
                    this.toastService.error('Error creating backorder: ' + (err.error?.message || err.message));
                }
            });
        }
    }

    onDeleteConfirm() {
        if (this.currentBackorder) {
            this.backorderService.delete(this.currentBackorder.id).subscribe({
                next: () => {
                    this.closeModals();
                    this.loadBackorders();
                    this.toastService.success('Backorder deleted successfully!');
                },
                error: (err: any) => {
                    this.toastService.error('Error deleting backorder: ' + (err.error?.message || err.message));
                },
            });
        }
    }

    toggleAddForm() {
        this.showAddForm = !this.showAddForm;
        this.currentBackorder = null;
    }

    closeModals() {
        this.showEditModal = false;
        this.showDeleteModal = false;
        this.showAcceptModal = false;
        this.showAddForm = false;
        this.currentBackorder = null;
        this.selectedSupplierId = null;
    }
}
