import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ExecutiveCart } from './executive-cart';

describe('ExecutiveCart', () => {
  let component: ExecutiveCart;
  let fixture: ComponentFixture<ExecutiveCart>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ExecutiveCart]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ExecutiveCart);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
