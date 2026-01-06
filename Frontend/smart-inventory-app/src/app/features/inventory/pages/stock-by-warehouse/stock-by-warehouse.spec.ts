import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StockByWarehouse } from './stock-by-warehouse';

describe('StockByWarehouse', () => {
  let component: StockByWarehouse;
  let fixture: ComponentFixture<StockByWarehouse>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StockByWarehouse]
    })
    .compileComponents();

    fixture = TestBed.createComponent(StockByWarehouse);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
