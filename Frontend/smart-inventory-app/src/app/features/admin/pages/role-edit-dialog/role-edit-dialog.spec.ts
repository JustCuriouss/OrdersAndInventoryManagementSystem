import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RoleEditDialog } from './role-edit-dialog';

describe('RoleEditDialog', () => {
  let component: RoleEditDialog;
  let fixture: ComponentFixture<RoleEditDialog>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RoleEditDialog]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RoleEditDialog);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
