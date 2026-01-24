import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'app-confirm-dialog',
    standalone: true,
    imports: [CommonModule],
    template: `
    <div class="modal fade show d-block" tabindex="-1" style="background: rgba(0,0,0,0.5)">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content border-0 shadow-lg ripple-border">
          <div class="modal-header border-0 pb-0">
            <h5 class="modal-title fw-bold text-dark">{{ title }}</h5>
            <button type="button" class="btn-close" (click)="onCancel()"></button>
          </div>
          <div class="modal-body py-4">
            <div class="d-flex align-items-center gap-3">
              <div class="icon-box" [class.bg-danger-light]="type === 'delete'" [class.bg-warning-light]="type === 'warning'">
                <i class="bi" [class.bi-trash]="type === 'delete'" [class.bi-exclamation-triangle]="type === 'warning'"
                   [class.text-danger]="type === 'delete'" [class.text-warning]="type === 'warning'"></i>
              </div>
              <div>
                <p class="mb-0 text-dark fw-medium">{{ message }}</p>
                <p class="text-muted small mb-0" *ngIf="description">{{ description }}</p>
              </div>
            </div>
          </div>
          <div class="modal-footer border-0 pt-0">
            <button type="button" class="btn btn-light px-4 text-dark" (click)="onCancel()">Cancel</button>
            <button type="button" class="btn px-4"
                    [class.btn-danger]="type === 'delete'"
                    [class.btn-warning]="type === 'warning'"
                    (click)="onConfirm()">
              {{ confirmLabel }}
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
    styles: [`
    .modal-content { border-radius: 1.25rem; }
    .icon-box {
      width: 48px;
      height: 48px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.5rem;
    }
    .bg-danger-light { background-color: #fee2e2; }
    .bg-warning-light { background-color: #fef3c7; }
    .ripple-border {
        border: 1px solid rgba(0,0,0,0.05);
    }
  `]
})
export class ConfirmDialogComponent {
    @Input() title: string = 'Confirm Action';
    @Input() message: string = 'Are you sure you want to proceed?';
    @Input() description: string = '';
    @Input() confirmLabel: string = 'Confirm';
    @Input() type: 'delete' | 'warning' | 'info' = 'info';

    @Output() confirm = new EventEmitter<void>();
    @Output() cancel = new EventEmitter<void>();

    onConfirm() { this.confirm.emit(); }
    onCancel() { this.cancel.emit(); }
}
