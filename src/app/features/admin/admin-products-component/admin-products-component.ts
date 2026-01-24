import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GenericTableComponent } from '../../../shared/components/generic-table/generic-table.component';
import { TableColumn } from '../../../shared/models/table-column.model';
import { SidebarComponent } from '../../../shared/components/side-bar/side-bar';
import { GenericFormComponent } from '../../../shared/components/generic-form/generic-form.component';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { FormField } from '../../../shared/models/form-field.model';
import { ProductService } from '../../public/products/services/product-service';
import { CategoryService } from '../admin-categories-component/service/category-service';
import { WarehouseService } from '../warehouses/services/warehouse.service';
import { ToastService } from '../../../shared/services/toast.service';

@Component({
    selector: 'app-admin-products',
    standalone: true,
    imports: [CommonModule, GenericTableComponent, SidebarComponent, GenericFormComponent],
    templateUrl: './admin-products-component.html',
    styleUrl: './admin-products-component.css',
})
export class AdminProductsComponent implements OnInit {
    products: any[] = [];
    categories: any[] = [];
    warehouses: any[] = [];
    showAddForm = false;
    showEditModal = false;
    showDeleteModal = false;
    showViewModal = false;
    currentProduct: any = null;
    viewedImageUrl: string = '';
    deleteType: 'soft' | 'hard' = 'soft';

    // Pagination
    currentPage = 0;
    pageSize = 10;
    totalElements = 0;
    totalPages = 0;

    productColumns: TableColumn[] = [
        { key: 'id', label: 'ID', sortable: true },
        { key: 'name', label: 'Name', sortable: true },
        { key: 'sku', label: 'SKU', sortable: true },
        { key: 'price', label: 'Price', sortable: true },
        { key: 'unit', label: 'Unit' },
        {
            key: 'active',
            label: 'Status',
            type: 'badge',
            badgeClass: (s: boolean) => s ? 'bg-success' : 'bg-secondary',
            transform: (value: boolean) => value ? 'Active' : 'Inactive'
        },
        { key: 'actions', label: 'Actions', type: 'actions' }
    ];

    productFields: FormField<any>[] = [];

    constructor(
        private productService: ProductService,
        private categoryService: CategoryService,
        private warehouseService: WarehouseService,
        private toastService: ToastService
    ) { }

    ngOnInit(): void {
        this.loadCategories();
        this.loadWarehouses();
        this.loadProducts();
    }

    loadCategories() {
        this.categoryService.getAll(0, 100).subscribe({
            next: (res: any) => {
                this.categories = Array.isArray(res.content) ? res.content : (Array.isArray(res) ? res : []);
                this.buildFormFields();
            },
            error: (err: any) => console.error('Error loading categories:', err)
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
        // Show categories that are not explicitly inactive
        const activeCategories = this.categories.filter((c: any) => c.active !== false);
        const categoryOptions = activeCategories.map((c: any) => ({ label: c.name, value: c.id }));

        // Show all warehouses for now, but handle potential pagination object
        const warehouseList = Array.isArray(this.warehouses) ? this.warehouses : (this.warehouses as any).content || [];
        const warehouseOptions = warehouseList.map((w: any) => ({ label: w.name, value: w.id }));

        this.productFields = [
            { key: 'sku', label: 'SKU', controlType: 'text', required: true, placeholder: 'Enter SKU' },
            { key: 'name', label: 'Product Name', controlType: 'text', required: true, placeholder: 'Enter product name' },
            { key: 'description', label: 'Description', controlType: 'textarea', required: true, placeholder: 'Enter description' },
            { key: 'price', label: 'Price', controlType: 'number', required: true, placeholder: '0.00' },
            { key: 'unit', label: 'Unit', controlType: 'text', required: true, placeholder: 'e.g., kg, pcs' },
            { key: 'warehouseId', label: 'Warehouse', controlType: 'select', required: true, options: warehouseOptions },
            { key: 'categoryId', label: 'Category', controlType: 'select', required: true, options: categoryOptions },
            { key: 'active', label: 'Is Active', controlType: 'checkbox', value: true },
            { key: 'imageUrls', label: 'Product Images', controlType: 'file', required: true, multiple: true }
        ];
    }

    loadProducts() {
        this.productService.getAll(this.currentPage, this.pageSize).subscribe({
            next: (res: any) => {
                if (res && res.content) {
                    this.products = res.content;
                    this.totalElements = res.totalElements;
                    this.totalPages = res.totalPages;
                } else {
                    this.products = res || [];
                    this.totalElements = this.products.length;
                    this.totalPages = 1;
                }
            },
            error: (err: any) => { this.toastService.error('Error loading products: ' + (err.error?.message || err.message)); },
        });
    }

    onPageChange(page: number) {
        this.currentPage = page;
        this.loadProducts();
    }

    onPageSizeChange(size: number) {
        this.pageSize = size;
        this.currentPage = 0;
        this.loadProducts();
    }

    onTableAction(event: { type: string, item: any }) {
        if (event.type === 'edit') {
            this.currentProduct = { ...event.item };
            // Map category id for the form
            if (event.item.category) {
                this.currentProduct.categoryId = event.item.category.id;
            }
            // Map warehouseId for the form (populated from backend now)
            if (event.item.warehouseId) {
                this.currentProduct.warehouseId = event.item.warehouseId;
            }
            this.showEditModal = true;
        }
        else if (event.type === 'delete') {
            this.currentProduct = event.item;
            this.deleteType = 'soft';
            this.showDeleteModal = true;
        }
        else if (event.type === 'view') {
            this.currentProduct = event.item;
            this.viewedImageUrl = this.currentProduct.imageUrls && this.currentProduct.imageUrls.length > 0 ? this.currentProduct.imageUrls[0] : '';
            this.showViewModal = true;
        }
    }

    onFormSubmit(formData: any) {
        if (this.currentProduct) {
            // For update, send FormData (now supports images)
            const updateFormData = new FormData();
            const files: File[] = [];

            Object.keys(formData).forEach((key) => {
                const value = formData[key];
                if (value !== null && value !== undefined) {
                    if (key === 'imageUrls') {
                        if (Array.isArray(value)) {
                            value.forEach(v => {
                                if (v instanceof File) files.push(v);
                            });
                        } else if (value instanceof File) {
                            files.push(value);
                        }
                    } else if (key !== 'imageUrls') {
                        updateFormData.append(key, String(value));
                    }
                }
            });

            files.forEach((file) => updateFormData.append('images', file, file.name));

            this.productService.update(this.currentProduct.id, updateFormData).subscribe({
                next: () => {
                    this.closeModals();
                    this.loadProducts();
                    this.toastService.success('Product updated successfully!');
                },
                error: (err: any) => { this.toastService.error('Error updating product: ' + (err.error?.message || err.message)); }
            });
        } else {
            // For create, send FormData
            const productFormData = new FormData();
            const files: File[] = [];

            Object.keys(formData).forEach((key) => {
                const value = formData[key];
                if (value !== null && value !== undefined) {
                    if (key === 'imageUrls') {
                        if (Array.isArray(value)) {
                            value.forEach(v => {
                                if (v instanceof File) files.push(v);
                            });
                        } else if (value instanceof File) {
                            files.push(value);
                        }
                    } else {
                        productFormData.append(key, String(value));
                    }
                }
            });

            files.forEach((file) => productFormData.append('imageUrls', file, file.name));

            this.productService.create(productFormData).subscribe({
                next: () => {
                    this.closeModals();
                    this.loadProducts();
                    this.toastService.success('Product created successfully!');
                },
                error: (err: any) => { this.toastService.error('Error creating product: ' + (err.error?.message || err.message)); }
            });
        }
    }

    onDeleteConfirm() {
        if (this.currentProduct) {
            const isHard = this.deleteType === 'hard';
            this.productService.delete(this.currentProduct.id, isHard).subscribe({
                next: () => {
                    this.closeModals();
                    this.loadProducts();
                    const deleteTypeText = isHard ? 'permanently deleted' : 'deactivated';
                    this.toastService.success(`Product ${deleteTypeText} successfully!`);
                },
                error: (err: any) => { this.toastService.error('Error deleting product: ' + (err.error?.message || err.message)); },
            });
        }
    }

    setDeleteType(type: 'soft' | 'hard') {
        this.deleteType = type;
    }

    setMainImage(url: string) {
        this.viewedImageUrl = url;
    }

    toggleAddForm() { this.showAddForm = !this.showAddForm; this.currentProduct = null; }
    closeModals() {
        this.showEditModal = false;
        this.showDeleteModal = false;
        this.showAddForm = false;
        this.showViewModal = false;
        this.currentProduct = null;
    }
}
