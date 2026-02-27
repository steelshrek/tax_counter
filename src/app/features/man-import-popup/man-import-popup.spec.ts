import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ManImportPopup } from './man-import-popup';

describe('ManImportPopup', () => {
  let component: ManImportPopup;
  let fixture: ComponentFixture<ManImportPopup>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ManImportPopup]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ManImportPopup);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
