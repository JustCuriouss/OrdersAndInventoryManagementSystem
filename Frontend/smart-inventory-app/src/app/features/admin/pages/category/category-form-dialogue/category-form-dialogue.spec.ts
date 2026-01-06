import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CategoryFormDialogue } from './category-form-dialogue';

describe('CategoryFormDialogue', () => {
  let component: CategoryFormDialogue;
  let fixture: ComponentFixture<CategoryFormDialogue>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CategoryFormDialogue]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CategoryFormDialogue);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
