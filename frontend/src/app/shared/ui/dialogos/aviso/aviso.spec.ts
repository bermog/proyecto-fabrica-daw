import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Aviso } from './aviso';

describe('Aviso', () => {
  let component: Aviso;
  let fixture: ComponentFixture<Aviso>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Aviso],
      providers: [
        { provide: MAT_DIALOG_DATA, useValue: { titulo: 'Título', mensaje: 'Mensaje' } },
        { provide: MatDialogRef, useValue: {} },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Aviso);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
