import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InvoiceRegistryDialogue } from './invoice-registry-dialogue';

describe('InvoiceRegistryDialogue', () => {
  let component: InvoiceRegistryDialogue;
  let fixture: ComponentFixture<InvoiceRegistryDialogue>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [InvoiceRegistryDialogue]
    })
    .compileComponents();

    fixture = TestBed.createComponent(InvoiceRegistryDialogue);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
