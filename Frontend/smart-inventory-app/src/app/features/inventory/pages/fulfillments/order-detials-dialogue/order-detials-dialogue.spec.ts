import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OrderDetialsDialogue } from './order-detials-dialogue';

describe('OrderDetialsDialogue', () => {
  let component: OrderDetialsDialogue;
  let fixture: ComponentFixture<OrderDetialsDialogue>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OrderDetialsDialogue]
    })
    .compileComponents();

    fixture = TestBed.createComponent(OrderDetialsDialogue);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
