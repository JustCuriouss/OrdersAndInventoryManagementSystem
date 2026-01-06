import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InvoiceDialogue } from './invoice-dialogue';

describe('InvoiceDialogue', () => {
  let component: InvoiceDialogue;
  let fixture: ComponentFixture<InvoiceDialogue>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [InvoiceDialogue]
    })
    .compileComponents();

    fixture = TestBed.createComponent(InvoiceDialogue);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
