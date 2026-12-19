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

// De cualquier tipo: la pantalla que los recibe dice cuál, como `valores as Provincia`.
export type ValoresFormulario = Record<string, any>;

interface ObjetoApi {
  id?: number;
}

// El objeto que llega con la entidad y el de las opciones son copias distintas: se comparan por id.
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
  // Cuántas columnas de las 5 ocupa el campo (1 por defecto; una lista sin indicarlo ocupa todas y va al final).
  columnas?: 1 | 2 | 3 | 4 | 5;
  // El campo se pinta detrás de los datos (hgFormularioDatos) en vez de antes
  alFinal?: boolean;
  // Con opciones el campo es una lista (select). Es una función para poder leer una señal
  // y que las opciones lleguen después de crear el formulario.
  opciones?: () => OpcionCampo[];
  validaciones: ValidatorFn[];
  // El mensaje de cada validación: required, pattern, maxlength...
  errores: Record<string, string>;
}

// Formulario de campos de texto y listas para poner dentro de un diálogo: los campos en una rejilla de 5
// columnas, el panel de mensajes (hg-mensajes) y los botones «Deshacer cambios» y «Guardar», apagados
// mientras no hay cambios. Con `textoSecundario` el botón secundario lleva ese texto, no se apaga y emite
// `cancelar`. Se pueden proyectar dos huecos:
//   <div hgFormularioDatos>...</div>  en la rejilla de los campos, a continuación de ellos
//   <button hgBoton hgFormularioAccionIzquierda>...</button>  en la fila de botones, a la izquierda del todo
@Component({
  selector: 'hg-formulario',
  imports: [ReactiveFormsModule, Boton, Mensajes],
  templateUrl: './formulario.html',
})
export class Formulario implements OnInit {
  // Cuenta los formularios creados para que sus id no se repitan cuando hay un diálogo encima de otro.
  private static contador = 0;

  private readonly confirmacionService = inject(ConfirmacionService);

  readonly campos = input.required<CampoFormulario[]>();

  // Los valores de todos los campos, solo cuando no hay errores.
  readonly guardar = output<ValoresFormulario>();

  // Con texto, el botón secundario deja de ser «Deshacer cambios»: se llama así, está siempre encendido y
  // solo emite `cancelar`, sin tocar los campos.
  readonly textoSecundario = input<string | undefined>();
  readonly cancelar = output<void>();

  protected readonly formulario = new FormRecord<FormControl<unknown>>({});
  protected readonly prefijo = `formulario-${++Formulario.contador}`;
  // El borde rojo de un campo con error solo sale cuando se ha tocado el campo o se ha intentado guardar.
  protected readonly intentado = signal(false);

  // Los mensajes del panel, encima de los botones. El padre los rellena (por ejemplo con los de un 400 de la
  // API) y la × del panel los vacía. Al guardar con errores salen los de los campos: el error se dice una sola
  // vez, en el panel, y el campo solo se marca con el borde rojo.
  readonly mensajes = model<MensajeVista[]>([]);

  // Los valores de ahora y los últimos guardados: hay cambios si algún campo es distinto.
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

  // Lee desde fuera el valor de ahora de un campo, se haya guardado o no. Es reactivo, como hayCambios.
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

  // Va en una fila entera una lista que no diga cuántas columnas quiere.
  protected ocupaFila(campo: CampoFormulario): boolean {
    return !!campo.opciones && !campo.columnas;
  }

  // La clase del catálogo que dice cuántas de las 5 columnas ocupa el campo, o '' si no indica.
  // En una pantalla estrecha, por debajo del punto de corte `tablet`, la rejilla es de 1 columna.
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
    // Los errores de los campos van al panel, que es el único sitio donde se escriben.
    this.mensajes.set(
      this.campos()
        .map((campo) => ({ campo: campo.nombre, mensaje: this.mensaje(campo), tipo: 'error' as const }))
        .filter((m) => m.mensaje),
    );
  }
}
