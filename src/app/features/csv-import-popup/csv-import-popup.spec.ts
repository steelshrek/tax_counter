import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CsvImportPopup } from './csv-import-popup';

describe('CsvImportPopup', () => {
  let component: CsvImportPopup;
  let fixture: ComponentFixture<CsvImportPopup>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CsvImportPopup]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CsvImportPopup);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
