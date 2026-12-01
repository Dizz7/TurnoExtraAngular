import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { EventosService } from '../../services/eventos';
import { AgendaEventos } from '../../models/evento';
import { RUTAS_JSON } from '../../data/rutas-json';

/** Agenda pública de eventos ficticios obtenida por HTTP desde GitHub Pages. */
@Component({
  selector: 'app-eventos',
  templateUrl: './eventos.html',
  styleUrl: './eventos.css',
})
export class Eventos {
  /** Servicio de lectura de la agenda remota. */
  private readonly servicio = inject(EventosService);
  /** Ciclo de vida utilizado para cancelar solicitudes al abandonar la página. */
  private readonly destroyRef = inject(DestroyRef);
  /** Agenda recibida, o null cuando aún no hay una respuesta válida. */
  readonly agenda = signal<AgendaEventos | null>(null);
  /** Estado de carga de la petición. */
  readonly cargando = signal(false);
  /** Mensaje recuperable de error. */
  readonly error = signal('');
  /** URL pública de la fuente de información. */
  readonly fuente = RUTAS_JSON.eventos;
  /** Solicita la agenda al abrir la página. */
  constructor() { this.cargar(); }
  /** Consulta la fuente, evita solicitudes simultáneas y permite reintentar tras un fallo. */
  cargar(): void {
    if (this.cargando()) return;
    this.cargando.set(true); this.error.set(''); this.agenda.set(null);
    this.servicio.obtener().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: agenda => { this.agenda.set(agenda); this.cargando.set(false); },
      error: () => { this.error.set('No pudimos cargar los eventos. Revisa tu conexión e inténtalo nuevamente.'); this.cargando.set(false); },
    });
  }
  /**
   * Presenta el inicio en horario de Santiago, independiente de la zona del visitante.
   * @param valor Fecha ISO validada por el servicio.
   * @returns Fecha y hora legibles en español de Chile.
   */
  fecha(valor: string): string {
    return new Intl.DateTimeFormat('es-CL', { timeZone: 'America/Santiago', dateStyle: 'long', timeStyle: 'short' }).format(new Date(valor));
  }
}
