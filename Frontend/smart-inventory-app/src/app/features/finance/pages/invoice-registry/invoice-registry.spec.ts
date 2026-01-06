import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InvoiceRegistry } from './invoice-registry';

describe('InvoiceRegistry', () => {
  let component: InvoiceRegistry;
  let fixture: ComponentFixture<InvoiceRegistry>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [InvoiceRegistry]
    })
    .compileComponents();

    fixture = TestBed.createComponent(InvoiceRegistry);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
