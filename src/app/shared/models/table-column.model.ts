export interface TableColumn {
    key: string;
    label: string;
    sortable?: boolean;
    filterable?: boolean;
    type?: 'text' | 'number' | 'date' | 'badge' | 'actions';
    badgeClass?: (value: any) => string;
    transform?: (value: any) => string;
}
