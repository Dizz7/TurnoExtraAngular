import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { CurrencyPipe, DecimalPipe } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { EstadisticasService } from '../../services/estadisticas';
import { Estadisticas } from '../../models/estadisticas';
import { CATEGORIAS } from '../../data/categorias';

/** Panel de demostración incluido en la ruta protegida de administración. */
@Component({
  selector: 'app-panel-estadisticas',
  imports: [CurrencyPipe, DecimalPipe],
  templateUrl: './panel-estadisticas.html',
  styleUrl: './panel-estadisticas.css',
})
export class PanelEstadisticas {
  /** Servicio de consulta del JSON interno. */
  private readonly servicio = inject(EstadisticasService);
  /** Cancela las suscripciones al abandonar la vista. */
  private readonly destroyRef = inject(DestroyRef);
  /** Respuesta vigente; null antes de cargar o después de un error. */
  readonly datos = signal<Estadisticas | null>(null);
  /** Estado de la solicitud en curso. */
  readonly cargando = signal(false);
  /** Mensaje recuperable de error. */
  readonly error = signal('');
  /** Nombres legibles de las categorías existentes. */
  readonly categorias = CATEGORIAS;
  /** Suma de los ingresos del desglose ficticio. */
  readonly ingresos = computed(() => this.datos()?.ventasPorCategoria.reduce((n, v) => n + v.ingresos, 0) ?? 0);
  /** Suma de las unidades del desglose ficticio. */
  readonly unidades = computed(() => this.datos()?.ventasPorCategoria.reduce((n, v) => n + v.unidades, 0) ?? 0);
  /** Inicia la consulta al crear el panel. */
  constructor() { this.cargar(); }
  /** Consulta o reintenta la carga; evita peticiones simultáneas y datos anteriores. */
  cargar(): void {
    if (this.cargando()) return;
    this.cargando.set(true);
    this.error.set('');
    this.datos.set(null);
    this.servicio.obtener().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: datos => { this.datos.set(datos); this.cargando.set(false); },
      error: () => {
        this.error.set('No pudimos cargar las estadísticas. Inténtalo nuevamente.');
        this.cargando.set(false);
      },
    });
  }
}
