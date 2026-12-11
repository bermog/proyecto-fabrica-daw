import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ComunidadListado } from './comunidad-listado';

describe('ComunidadListado', () => {
  let component: ComunidadListado;
  let fixture: ComponentFixture<ComunidadListado>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ComunidadListado],
    }).compileComponents();

    fixture = TestBed.createComponent(ComunidadListado);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
