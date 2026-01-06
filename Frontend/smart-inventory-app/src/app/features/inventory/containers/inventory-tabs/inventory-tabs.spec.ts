import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InventoryTabs } from './inventory-tabs';

describe('InventoryTabs', () => {
  let component: InventoryTabs;
  let fixture: ComponentFixture<InventoryTabs>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [InventoryTabs]
    })
    .compileComponents();

    fixture = TestBed.createComponent(InventoryTabs);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
