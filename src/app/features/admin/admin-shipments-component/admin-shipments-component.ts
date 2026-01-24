import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GenericTableComponent } from '../../../shared/components/generic-table/generic-table.component';
import { TableColumn } from '../../../shared/models/table-column.model';
import { SidebarComponent } from '../../../shared/components/side-bar/side-bar';
import { GenericFormComponent } from '../../../shared/components/generic-form/generic-form.component';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { FormField } from '../../../shared/models/form-field.model';
import { ShipmentService } from './service/shipment-service';
import { SalesOrderService } from '../admin-sales-orders-component/service/sales-order-service';
import { WarehouseService } from '../warehouses/services/warehouse.service';
import { ToastService } from '../../../shared/services/toast.service';

@Component({
    selector: 'app-admin-shipments',
    standalone: true,
    imports: [CommonModule, GenericTableComponent, SidebarComponent, GenericFormComponent, ConfirmDialogComponent],
    templateUrl: './admin-shipments-component.html',
    styleUrl: './admin-shipments-component.css',
})
export class AdminShipmentsComponent implements OnInit {
    shipments: any[] = [];
    salesOrders: any[] = [];
    warehouses: any[] = [];
    currentShipment: any = null;
    showAddForm = false;
    showEditModal = false;
    showDeleteModal = false;

    // Pagination
    currentPage = 0;
    pageSize = 10;
    totalElements = 0;
    totalPages = 0;

    shipmentColumns: TableColumn[] = [
        { key: 'id', label: 'ID', sortable: true },
        { key: 'carrier', label: 'Carrier', sortable: true },
        { key: 'trackingNumber', label: 'Tracking #', sortable: true },
        {
            key: 'status', label: 'Status', type: 'badge', badgeClass: (s: string) => {
                switch (s) {
                    case 'PLANNED': return 'bg-primary';
                    case 'IN_TRANSIT': return 'bg-warning text-dark';
                    case 'DELIVERED': return 'bg-success';
                    default: return 'bg-secondary';
                }
            }
        },
        { key: 'city', label: 'City' },
        { key: 'country', label: 'Country' },
        { key: 'actions', label: 'Actions', type: 'actions' }
    ];

    shipmentFields: FormField<any>[] = [];

    constructor(
        private shipmentService: ShipmentService,
        private salesOrderService: SalesOrderService,
        private warehouseService: WarehouseService,
        private toastService: ToastService
    ) { }

    ngOnInit(): void {
        this.loadSalesOrders();
        this.loadWarehouses();
        this.loadShipments();
    }

    loadSalesOrders() {
        this.salesOrderService.getAll(0, 100).subscribe({
            next: (res: any) => {
                this.salesOrders = Array.isArray(res.content) ? res.content : (Array.isArray(res) ? res : []);
                this.buildFormFields();
            },
            error: (err: any) => console.error('Error loading sales orders:', err)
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
        const salesOrderOptions = this.salesOrders.map((o: any) => ({ label: `Order #${o.id} - ${o.clientName}`, value: o.id }));
        const warehouseOptions = this.warehouses.map((w: any) => ({ label: w.name, value: w.id }));

        this.shipmentFields = [
            { key: 'salesOrderId', label: 'Sales Order', controlType: 'select', required: true, options: salesOrderOptions },
            { key: 'warehouseId', label: 'Warehouse', controlType: 'select', required: true, options: warehouseOptions },
            { key: 'carrier', label: 'Carrier', controlType: 'text', required: true, placeholder: 'e.g., FedEx' },
            { key: 'trackingNumber', label: 'Tracking Number', controlType: 'text', required: true, placeholder: 'Enter tracking #' },
            { key: 'street', label: 'Street', controlType: 'text', required: true, placeholder: 'Enter street' },
            { key: 'city', label: 'City', controlType: 'text', required: true, placeholder: 'Enter city' },
            { key: 'state', label: 'State', controlType: 'text', required: true, placeholder: 'Enter state' },
            { key: 'postalCode', label: 'Postal Code', controlType: 'text', required: true, placeholder: 'Enter postal code' },
            { key: 'country', label: 'Country', controlType: 'text', required: true, placeholder: 'Enter country' }
        ];
    }

    loadShipments() {
        this.shipmentService.getAll(this.currentPage, this.pageSize).subscribe({
            next: (res: any) => {
                if (res && res.content) {
                    this.shipments = res.content;
                    this.totalElements = res.totalElements;
                    this.totalPages = res.totalPages;
                } else {
                    this.shipments = res || [];
                    this.totalElements = this.shipments.length;
                    this.totalPages = 1;
                }
            },
            error: (err: any) => { this.toastService.error('Error loading shipments: ' + (err.error?.message || err.message)); },
        });
    }

    onPageChange(page: number) {
        this.currentPage = page;
        this.loadShipments();
    }

    onPageSizeChange(size: number) {
        this.pageSize = size;
        this.currentPage = 0;
        this.loadShipments();
    }

    onTableAction(event: { type: string, item: any }) {
        if (event.type === 'edit') { this.currentShipment = { ...event.item }; this.showEditModal = true; }
        else if (event.type === 'delete') { this.currentShipment = event.item; this.showDeleteModal = true; }
    }

    onFormSubmit(formData: any) {
        if (this.currentShipment) {
            this.shipmentService.update(this.currentShipment.id, formData).subscribe({
                next: () => {
                    this.closeModals();
                    this.loadShipments();
                    this.toastService.success('Shipment updated successfully!');
                },
                error: (err: any) => { this.toastService.error('Error updating shipment: ' + (err.error?.message || err.message)); }
            });
        } else {
            this.shipmentService.create(formData).subscribe({
                next: () => {
                    this.closeModals();
                    this.loadShipments();
                    this.toastService.success('Shipment created successfully!');
                },
                error: (err: any) => { this.toastService.error('Error creating shipment: ' + (err.error?.message || err.message)); }
            });
        }
    }

    onDeleteConfirm() {
        if (this.currentShipment) {
            this.shipmentService.delete(this.currentShipment.id).subscribe({
                next: () => {
                    this.closeModals();
                    this.loadShipments();
                    this.toastService.success('Shipment deleted successfully!');
                },
                error: (err: any) => { this.toastService.error('Error deleting shipment: ' + (err.error?.message || err.message)); },
            });
        }
    }

    toggleAddForm() { this.showAddForm = !this.showAddForm; this.currentShipment = null; }
    closeModals() { this.showEditModal = false; this.showDeleteModal = false; this.showAddForm = false; this.currentShipment = null; }
}
