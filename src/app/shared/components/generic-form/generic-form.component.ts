import { Component, EventEmitter, Input, Output, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FormField } from '../../models/form-field.model';

@Component({
    selector: 'app-generic-form',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './generic-form.component.html',
    styleUrl: './generic-form.component.css'
})
export class GenericFormComponent implements OnInit, OnChanges {
    @Input() fields: FormField<any>[] = [];
    @Input() submitLabel: string = 'Submit';
    @Input() initialData: any = {};
    @Output() formSubmit = new EventEmitter<any>();
    @Output() formCancel = new EventEmitter<void>();

    formData: any = {};

    ngOnInit() {
        this.initializeForm();
    }

    ngOnChanges(changes: SimpleChanges) {
        if (changes['initialData'] || changes['fields']) {
            this.initializeForm();
        }
    }

    initializeForm() {
        this.formData = { ...this.initialData };
        this.fields.forEach(field => {
            if (this.formData[field.key] === undefined) {
                this.formData[field.key] = field.value !== undefined ? field.value : '';
            }
        });
    }

    onSubmit() {
        this.formSubmit.emit(this.formData);
    }

    onCancel() {
        this.formCancel.emit();
    }

    onFileChange(event: any, field: FormField<any>) {
        const files = event.target.files;
        if (field.multiple) {
            this.formData[field.key] = Array.from(files);
        } else {
            this.formData[field.key] = files[0];
        }
    }
}
