import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GuestDetailsDialogue } from './guest-details-dialogue';

describe('GuestDetailsDialogue', () => {
  let component: GuestDetailsDialogue;
  let fixture: ComponentFixture<GuestDetailsDialogue>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GuestDetailsDialogue]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GuestDetailsDialogue);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
