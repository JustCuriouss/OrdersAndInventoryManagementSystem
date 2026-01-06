import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddWarehouseStockDialogue } from './add-warehouse-stock-dialogue';

describe('AddWarehouseStockDialogue', () => {
  let component: AddWarehouseStockDialogue;
  let fixture: ComponentFixture<AddWarehouseStockDialogue>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AddWarehouseStockDialogue]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AddWarehouseStockDialogue);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
