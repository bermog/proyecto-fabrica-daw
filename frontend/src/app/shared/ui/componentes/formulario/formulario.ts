import { Component, computed, inject, input, model, OnInit, output, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, FormRecord, ReactiveFormsModule, ValidatorFn } from '@angular/forms';
import { ConfirmacionService } from '../../dialogos/confirmacion/confirmacion-service';
import { Boton } from '../boton/boton';
import { MensajeVista, Mensajes } from '../mensajes/mensajes';

export interface OpcionCampo {
  valor: unknown;
  texto: string;
}

export type ValoresFormulario = Record<string, any>;

interface ObjetoApi {
  id?: number;
}

// La entidad y las opciones traen copias distintas del mismo objeto: se comparan por id.
export function mismoValor(a: unknown, b: unknown): boolean {
  if (typeof a === 'object' && typeof b === 'object' && a !== null && b !== null) {
    return (a as ObjetoApi).id === (b as ObjetoApi).id;
  }
  return a === b;
}

export interface CampoFormulario {
  nombre: string;
  etiqueta: string;
  valor?: unknown;
  // Una lista sin `columnas` ocupa la fila entera.
  columnas?: 1 | 2 | 3 | 4 | 5;
  alFinal?: boolean;
  // Es una función para que las opciones puedan llegar después de crear el formulario.
  opciones?: () => OpcionCampo[];
  validaciones: ValidatorFn[];
  errores: Record<string, string>;
}

@Component({
  selector: 'hg-formulario',
  imports: [ReactiveFormsModule, Boton, Mensajes],
  templateUrl: './formulario.html',
})
export class Formulario implements OnInit {
  // Sus id no se repiten cuando hay un diálogo encima de otro.
  private static formulariosCreados = 0;

  private readonly confirmacionService = inject(ConfirmacionService);

  readonly campos = input.required<CampoFormulario[]>();

  readonly guardar = output<ValoresFormulario>();

  readonly textoSecundario = input<string | undefined>();
  readonly cancelar = output<void>();

  protected readonly formulario = new FormRecord<FormControl<unknown>>({});
  protected readonly prefijo = `formulario-${++Formulario.formulariosCreados}`;
  protected readonly intentado = signal(false);

  // El error se dice una sola vez, en el panel: el campo solo se marca con el borde rojo.
  readonly mensajes = model<MensajeVista[]>([]);

  private readonly valores = toSignal(this.formulario.valueChanges, {
    initialValue: {} as ValoresFormulario,
  });
  private readonly guardados = signal<ValoresFormulario>({});
  readonly hayCambios = computed(() => {
    const valores = this.valores();
    const guardados = this.guardados();
    return Object.keys(valores).some((nombre) => !mismoValor(valores[nombre], guardados[nombre]));
  });
  protected readonly mismoValor = mismoValor;

  ngOnInit(): void {
    for (const campo of this.campos()) {
      const control = new FormControl<unknown>(campo.valor ?? this.vacio(campo), {
        nonNullable: true,
        validators: campo.validaciones,
      });
      this.formulario.addControl(campo.nombre, control);
    }
    this.guardados.set(this.formulario.getRawValue());
  }

  confirmarGuardado(): void {
    this.guardados.set(this.formulario.getRawValue());
  }

  cargarGuardado(valores: ValoresFormulario): void {
    for (const [nombre, control] of Object.entries(this.formulario.controls)) {
      if (nombre in valores) {
        control.setValue(valores[nombre]);
      }
    }
    this.confirmarGuardado();
  }

  valor(nombre: string): unknown {
    return this.valores()[nombre];
  }

  protected confirmarYDeshacerCambios(): void {
    this.confirmacionService.confirmarDeshacerCambios().subscribe((confirmado) => {
      if (confirmado) {
        this.deshacerCambios();
      }
    });
  }

  // En un formulario nuevo, los guardados son los de salida (vacíos).
  deshacerCambios(): void {
    this.formulario.reset(this.guardados());
    this.intentado.set(false);
    this.mensajes.set([]);
  }

  private vacio(campo: CampoFormulario): unknown {
    return campo.opciones ? null : '';
  }

  protected id(nombre: string): string {
    return `${this.prefijo}-${nombre}`;
  }

  protected ocupaFila(campo: CampoFormulario): boolean {
    return !!campo.opciones && !campo.columnas;
  }

  // Por debajo del punto de corte `tablet`, la rejilla es de 1 columna.
  protected columnasDe(campo: CampoFormulario): string {
    const columnas = this.ocupaFila(campo) ? 5 : campo.columnas;
    return columnas ? `l-columns__area--span${columnas}@tablet` : '';
  }

  protected mensaje(campo: CampoFormulario): string {
    const control = this.formulario.controls[campo.nombre];
    if (!control.errors) {
      return '';
    }
    const seHaTocado = control.touched || this.intentado();
    if (!seHaTocado) {
      return '';
    }
    const primerError = Object.keys(control.errors)[0];
    return campo.errores[primerError];
  }

  protected intentarGuardar(): void {
    this.intentado.set(true);
    if (this.formulario.valid) {
      this.mensajes.set([]);
      this.guardar.emit(this.formulario.getRawValue());
      return;
    }
    this.mensajes.set(
      this.campos()
        .map((campo) => ({ campo: campo.nombre, mensaje: this.mensaje(campo), tipo: 'error' as const }))
        .filter((m) => m.mensaje),
    );
  }
}
