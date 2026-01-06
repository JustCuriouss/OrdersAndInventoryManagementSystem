import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StockByProduct } from './stock-by-product';

describe('StockByProduct', () => {
  let component: StockByProduct;
  let fixture: ComponentFixture<StockByProduct>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StockByProduct]
    })
    .compileComponents();

    fixture = TestBed.createComponent(StockByProduct);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
