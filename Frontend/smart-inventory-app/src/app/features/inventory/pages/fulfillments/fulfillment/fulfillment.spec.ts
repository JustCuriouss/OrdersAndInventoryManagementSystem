import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FulfillmentPage } from './fulfillment';

describe('FulfillmentPage', () => {
  let component: FulfillmentPage;
  let fixture: ComponentFixture<FulfillmentPage>;
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FulfillmentPage]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FulfillmentPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
