import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminSimpleOrdersComponent } from './admin-simple-orders-component';

describe('AdminSimpleOrdersComponent', () => {
  let component: AdminSimpleOrdersComponent;
  let fixture: ComponentFixture<AdminSimpleOrdersComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminSimpleOrdersComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminSimpleOrdersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
