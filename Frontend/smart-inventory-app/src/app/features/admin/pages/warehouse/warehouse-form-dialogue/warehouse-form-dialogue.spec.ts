import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WarehouseFormDialogue } from './warehouse-form-dialogue';

describe('WarehouseFormDialogue', () => {
  let component: WarehouseFormDialogue;
  let fixture: ComponentFixture<WarehouseFormDialogue>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WarehouseFormDialogue]
    })
    .compileComponents();

    fixture = TestBed.createComponent(WarehouseFormDialogue);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
