import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddStockDialogue } from './add-stock-dialogue';

describe('AddStockDialogue', () => {
  let component: AddStockDialogue;
  let fixture: ComponentFixture<AddStockDialogue>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AddStockDialogue]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AddStockDialogue);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
