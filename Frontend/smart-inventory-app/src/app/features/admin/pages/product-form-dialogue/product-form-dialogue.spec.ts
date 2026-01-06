import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProductFormDialogue } from './product-form-dialogue';

describe('ProductFormDialogue', () => {
  let component: ProductFormDialogue;
  let fixture: ComponentFixture<ProductFormDialogue>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductFormDialogue]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ProductFormDialogue);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
