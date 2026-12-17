import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { FormularioDialogo } from './formulario-dialogo';

describe('FormularioDialogo', () => {
  let fixture: ComponentFixture<FormularioDialogo>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FormularioDialogo],
      providers: [
        {
          provide: MAT_DIALOG_DATA,
          useValue: {
            titulo: 'Nueva comunidad',
            campos: [{ nombre: 'nombre', etiqueta: 'Nombre', validaciones: [], errores: {} }],
            guardar: () => {},
          },
        },
        { provide: MatDialogRef, useValue: {} },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(FormularioDialogo);
    await fixture.whenStable();
  });

  it('muestra el título y los campos', () => {
    const html: HTMLElement = fixture.nativeElement;
    expect(html.querySelector('h2')?.textContent).toContain('Nueva comunidad');
    expect(html.textContent).toContain('Nombre');
  });
});
