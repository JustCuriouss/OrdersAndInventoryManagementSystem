import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReasonDialogue } from './reason-dialogue';

describe('ReasonDialogue', () => {
  let component: ReasonDialogue;
  let fixture: ComponentFixture<ReasonDialogue>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReasonDialogue]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ReasonDialogue);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
