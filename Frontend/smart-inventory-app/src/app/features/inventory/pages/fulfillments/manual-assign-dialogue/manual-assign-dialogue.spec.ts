import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ManualAssignDialogue } from './manual-assign-dialogue';

describe('ManualAssignDialogue', () => {
  let component: ManualAssignDialogue;
  let fixture: ComponentFixture<ManualAssignDialogue>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ManualAssignDialogue]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ManualAssignDialogue);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
