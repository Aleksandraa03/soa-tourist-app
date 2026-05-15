import { ComponentFixture, TestBed } from '@angular/core/testing';

import { KeyPointCreate } from './key-point-create';

describe('KeyPointCreate', () => {
  let component: KeyPointCreate;
  let fixture: ComponentFixture<KeyPointCreate>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [KeyPointCreate],
    }).compileComponents();

    fixture = TestBed.createComponent(KeyPointCreate);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
