export interface FormField<T> {
    key: string;
    label: string;
    controlType: 'text' | 'number' | 'textarea' | 'checkbox' | 'file' | 'select';
    required?: boolean;
    placeholder?: string;
    value?: T;
    multiple?: boolean;
    options?: { label: string, value: any }[];
}
