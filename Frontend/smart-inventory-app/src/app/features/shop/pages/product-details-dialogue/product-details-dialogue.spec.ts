import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProductDetailsDialogue } from './product-details-dialogue';

describe('ProductDetailsDialogue', () => {
  let component: ProductDetailsDialogue;
  let fixture: ComponentFixture<ProductDetailsDialogue>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductDetailsDialogue]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ProductDetailsDialogue);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
