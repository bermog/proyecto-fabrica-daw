import { Component, effect, inject, viewChild, ElementRef } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { DomSanitizer } from '@angular/platform-browser';
import { ActivatedRoute, Router } from '@angular/router';

// Sección TEMPORAL para enseñar la guía de estilos en el sprint del 22 de diciembre.
// La guía es un HTML completo (con su letra y sus estilos dentro) que está en public/guia-estilos-documento.html
// y se muestra entera en un iframe para que sus estilos no se mezclen con los de la aplicación.
// La sección actual va en el fragmento de la URL (`/diseno#botones`) y se habla con el iframe por
// postMessage: el menú lateral pide ir a una sección y el iframe avisa de la que se ve al hacer scroll.
// Para quitarla: borrar esta carpeta, su ruta en app.routes.ts, su grupo «Diseño» en el menú lateral,
// la clase c-marco, los iconos 'libro' y 'chevron_down' y public/guia-estilos-documento.html.
@Component({
  templateUrl: './diseno.html',
  host: { '(window:message)': 'alRecibirMensaje($event)' },
})
export class Diseno {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly marco = viewChild.required<ElementRef<HTMLIFrameElement>>('marco');
  private readonly fragmento = toSignal(this.route.fragment, { requireSync: true });
  // La última sección de la que avisó el iframe: ya se ve, no hace falta pedirle que vaya a ella
  private ultimaAvisada: string | null = null;

  protected readonly guia = inject(DomSanitizer).bypassSecurityTrustResourceUrl('guia-estilos-documento.html?embebida');

  constructor() {
    effect(() => {
      const id = this.fragmento();
      if (id && id !== this.ultimaAvisada) {
        this.irA(id, true);
      }
    });
  }

  // Al cargar la guía se coloca en la sección de la URL; sin sección se queda arriba, en la portada
  protected alCargar(): void {
    const id = this.fragmento();
    if (id) {
      this.irA(id, false);
    }
  }

  protected alRecibirMensaje(evento: MessageEvent): void {
    if (evento.origin !== location.origin || evento.source !== this.marco().nativeElement.contentWindow) {
      return;
    }
    if (evento.data?.tipo === 'seccion-activa') {
      this.ultimaAvisada = evento.data.id;
      this.router.navigate([], { relativeTo: this.route, fragment: evento.data.id ?? undefined, replaceUrl: true });
    }
  }

  private irA(id: string, suave: boolean): void {
    this.marco().nativeElement.contentWindow?.postMessage({ tipo: 'ir-a-seccion', id, suave }, location.origin);
  }
}
