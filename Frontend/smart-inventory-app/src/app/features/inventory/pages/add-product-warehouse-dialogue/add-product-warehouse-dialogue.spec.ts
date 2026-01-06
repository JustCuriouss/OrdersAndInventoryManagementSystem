import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddProductWarehouseDialogue } from './add-product-warehouse-dialogue';

describe('AddProductWarehouseDialogue', () => {
  let component: AddProductWarehouseDialogue;
  let fixture: ComponentFixture<AddProductWarehouseDialogue>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AddProductWarehouseDialogue]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AddProductWarehouseDialogue);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
