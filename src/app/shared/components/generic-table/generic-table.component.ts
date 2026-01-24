import { Component, Input, Output, EventEmitter, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TableColumn } from '../../models/table-column.model';

@Component({
    selector: 'app-generic-table',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './generic-table.component.html',
    styleUrl: './generic-table.component.css'
})
export class GenericTableComponent implements OnInit, OnChanges {
    @Input() data: any[] = [];
    @Input() columns: TableColumn[] = [];
    @Input() title: string = '';
    @Input() showSelection: boolean = true;
    @Input() showViewAction: boolean = false;
    @Input() showEditAction: boolean = true;
    @Input() showDeleteAction: boolean = true;
    @Input() customActions: { id: string, icon: string, classKey?: string, class?: string, title: string, show?: (item: any) => boolean }[] = [];

    // Pagination inputs
    @Input() showPagination: boolean = false;
    @Input() currentPage: number = 0;
    @Input() pageSize: number = 10;
    @Input() totalElements: number = 0;
    @Input() totalPages: number = 0;
    @Input() pageSizeOptions: number[] = [5, 10, 20, 50];

    @Output() actionClick = new EventEmitter<{ type: string, item: any }>();
    @Output() selectionChange = new EventEmitter<any[]>();
    @Output() pageChange = new EventEmitter<number>();
    @Output() pageSizeChange = new EventEmitter<number>();

    filteredData: any[] = [];
    selectedItems: Set<any> = new Set();
    searchTerm: string = '';
    sortKey: string = '';
    sortDirection: 'asc' | 'desc' = 'asc';

    ngOnInit() {
        this.filteredData = [...this.data];
    }

    ngOnChanges(changes: SimpleChanges) {
        if (changes['data']) {
            this.applyFilterAndSort();
        }
    }

    onSearch() {
        this.applyFilterAndSort();
    }

    onSort(key: string) {
        if (this.sortKey === key) {
            this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
        } else {
            this.sortKey = key;
            this.sortDirection = 'asc';
        }
        this.applyFilterAndSort();
    }

    applyFilterAndSort() {
        let result = [...this.data];

        // Filtering
        if (this.searchTerm) {
            const term = this.searchTerm.toLowerCase();
            result = result.filter(item =>
                this.columns.some(col => {
                    const val = item[col.key];
                    return val && val.toString().toLowerCase().includes(term);
                })
            );
        }

        // Sorting
        if (this.sortKey) {
            result.sort((a, b) => {
                const valA = a[this.sortKey];
                const valB = b[this.sortKey];

                if (valA < valB) return this.sortDirection === 'asc' ? -1 : 1;
                if (valA > valB) return this.sortDirection === 'asc' ? 1 : -1;
                return 0;
            });
        }

        this.filteredData = result;
    }

    onAction(type: string, item: any) {
        this.actionClick.emit({ type, item });
    }

    toggleSelection(item: any) {
        if (this.selectedItems.has(item)) {
            this.selectedItems.delete(item);
        } else {
            this.selectedItems.add(item);
        }
        this.selectionChange.emit(Array.from(this.selectedItems));
    }

    toggleAll(event: any) {
        if (event.target.checked) {
            this.filteredData.forEach(item => this.selectedItems.add(item));
        } else {
            this.selectedItems.clear();
        }
        this.selectionChange.emit(Array.from(this.selectedItems));
    }

    isAllSelected() {
        return this.filteredData.length > 0 && this.selectedItems.size >= this.filteredData.length;
    }

    // Pagination methods
    goToPage(page: number) {
        if (page >= 0 && page < this.totalPages) {
            this.pageChange.emit(page);
        }
    }

    onPageSizeSelect(event: Event) {
        const select = event.target as HTMLSelectElement;
        const size = parseInt(select.value, 10);
        this.pageSizeChange.emit(size);
    }

    getDisplayValue(item: any, col: TableColumn): string {
        const value = item[col.key];
        if (col.transform) {
            return col.transform(value);
        }
        return value;
    }

    get startRecord(): number {
        return this.totalElements === 0 ? 0 : this.currentPage * this.pageSize + 1;
    }

    get endRecord(): number {
        return Math.min((this.currentPage + 1) * this.pageSize, this.totalElements);
    }

    get visiblePages(): number[] {
        const pages: number[] = [];
        const maxVisible = 5;
        let start = Math.max(0, this.currentPage - Math.floor(maxVisible / 2));
        let end = Math.min(this.totalPages, start + maxVisible);

        if (end - start < maxVisible) {
            start = Math.max(0, end - maxVisible);
        }

        for (let i = start; i < end; i++) {
            pages.push(i);
        }
        return pages;
    }
}
