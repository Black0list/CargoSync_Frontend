import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminPurchaseOrdersComponent } from './admin-purchase-orders-component';

describe('AdminPurchaseOrdersComponent', () => {
  let component: AdminPurchaseOrdersComponent;
  let fixture: ComponentFixture<AdminPurchaseOrdersComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminPurchaseOrdersComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminPurchaseOrdersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
