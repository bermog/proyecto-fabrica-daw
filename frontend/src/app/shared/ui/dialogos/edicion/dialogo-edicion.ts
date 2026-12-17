import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, input, output, viewChild } from '@angular/core';
import { MatDialogRef } from '@angular/material/dialog';
import { Observable } from 'rxjs';
import { Dialogo } from '../../componentes/dialogo/dialogo';
import { CampoFormulario, Formulario } from '../../componentes/formulario/formulario';
import { AvisoService } from '../aviso/aviso-service';
import { ConfirmacionService } from '../confirmacion/confirmacion-service';
import { DatosConfirmacion } from '../confirmacion/confirmacion';
import { mensajeDeError } from '../mensaje-de-error';
import { Boton } from '../../componentes/boton/boton';

export interface DatoEdicion {
  etiqueta: string;
  // Una función, para que un valor que llega de una petición se actualice en pantalla.
  valor: () => string | number | undefined;
  // Cuántas de las 5 columnas ocupa (1 por defecto), para que un texto largo se vea entero.
  columnas?: 1 | 2 | 3 | 4 | 5;
}

// Base común de los diálogos de edición (comunidad, provincia, municipio). Se usa dentro de la
// plantilla del diálogo de cada entidad. Lo que se escribe dentro de la etiqueta (la tabla de lo
// que contiene, con su título y su botón de alta) sale debajo de los botones.
@Component({
  selector: 'hg-dialogo-edicion',
  imports: [Dialogo, Formulario, Boton],
  templateUrl: './dialogo-edicion.html',
  // Sin caja propia, para que hg-dialogo pueda llenar el alto de la ventana
  host: { class: 'l-contents' },
})
export class DialogoEdicion<T = unknown> {
  private readonly avisoService = inject(AvisoService);
  private readonly confirmacionService = inject(ConfirmacionService);
  private readonly ref = inject<MatDialogRef<unknown, boolean>>(MatDialogRef);
  private readonly formulario = viewChild.required(Formulario);
  // Evita abrir una segunda pregunta si se pulsa Escape o se hace clic fuera otra vez
  private preguntando = false;

  // El nombre guardado: quien usa el diálogo lo cambia al recibir lo guardado.
  readonly titulo = input.required<string>();
  // Qué es lo que se edita, sobre el título (por ejemplo, «Comunidad autónoma»)
  readonly subtitulo = input<string>();
  // El texto del botón que borra, con lo que se borra («Borrar comunidad»)
  readonly textoBorrar = input('Borrar');
  readonly campos = input.required<CampoFormulario[]>();
  readonly datos = input<DatoEdicion[]>([]);
  // La petición de guardar con los valores de los campos. Devuelve el objeto ya guardado.
  readonly guardar = input.required<(valores: Record<string, string>) => Observable<T>>();
  // La petición de borrar.
  readonly borrar = input.required<() => Observable<unknown>>();
  // Una función, para que el mensaje use el nombre guardado más reciente.
  readonly confirmacionBorrado = input.required<() => DatosConfirmacion>();

  // Lo que devuelve la API al guardar.
  readonly guardado = output<T>();

  constructor() {
    // Material no cierra solo: la × (en la plantilla), el clic fuera y Escape pasan por cerrarDesdeUsuario.
    this.ref.disableClose = true;
    this.ref.backdropClick().subscribe(() => this.cerrarDesdeUsuario());
    this.ref.keydownEvents().subscribe((evento) => {
      if (evento.key === 'Escape') {
        this.cerrarDesdeUsuario();
      }
    });
  }

  // Sin cambios cierra; con cambios pregunta si se descartan y cierra solo si se confirma.
  protected cerrarDesdeUsuario(): void {
    if (!this.formulario().hayCambios()) {
      this.ref.close();
      return;
    }
    if (this.preguntando) {
      return;
    }
    this.preguntando = true;
    this.confirmacionService.descartarCambios().subscribe((descartar) => {
      this.preguntando = false;
      if (descartar) {
        this.ref.close();
      }
    });
  }

  protected hayCampoTitulo(): boolean {
    return this.campos().some((c) => c.enTitulo);
  }

  // El valor de ahora de un campo, para un dato que depende de lo que se está eligiendo.
  valor(nombre: string): string | undefined {
    return this.formulario().valor(nombre);
  }

  // Lo que se escribe en el título va al campo del formulario que tenga enTitulo.
  protected alEscribirTitulo(texto: string): void {
    const campo = this.campos().find((c) => c.enTitulo);
    if (campo) this.formulario().poner(campo.nombre, texto);
  }

  protected alGuardar(valores: Record<string, string>): void {
    const peticionGuardar = this.guardar();
    peticionGuardar(valores).subscribe({
      next: (guardado) => {
        // Los campos pasan a mostrar lo guardado y «Guardar» se apaga.
        this.formulario().marcarGuardado(guardado as Record<string, unknown>);
        this.guardado.emit(guardado);
      },
      // Los campos no se tocan: no se pierde lo escrito.
      error: (error: HttpErrorResponse) => this.avisarError(error),
    });
  }

  protected alBorrar(): void {
    const crearConfirmacion = this.confirmacionBorrado();
    this.confirmacionService.confirmar(crearConfirmacion()).subscribe((confirmado) => {
      if (confirmado) this.borrarYCerrar();
    });
  }

  private borrarYCerrar(): void {
    const peticionBorrar = this.borrar();
    peticionBorrar().subscribe({
      next: () => this.ref.close(true),
      error: (error: HttpErrorResponse) => this.avisarError(error),
    });
  }

  private avisarError(error: HttpErrorResponse): void {
    this.avisoService.mostrar({ titulo: 'Error', mensaje: mensajeDeError(error) });
  }
}
