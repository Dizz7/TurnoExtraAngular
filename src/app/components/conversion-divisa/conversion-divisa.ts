import { Component, DestroyRef, Input, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DivisasService } from '../../services/divisas';
import { CotizacionDolar } from '../../models/divisa';

/** Conversión opcional y orientativa del precio; no interviene en el carrito. */
@Component({
  selector: 'app-conversion-divisa',
  templateUrl: './conversion-divisa.html',
  styleUrl: './conversion-divisa.css'
})
export class ConversionDivisa {
  /** Precio vigente del juego, siempre en CLP. */
  @Input({ required: true }) precio = 0;
  /** Última respuesta válida; se limpia al volver a consultar. */
  readonly cotizacion = signal<CotizacionDolar | null>(null);
  /** Indica una petición pendiente e impide consultas simultáneas. */
  readonly cargando = signal(false);
  /** Activa el mensaje recuperable y el botón de reintento. */
  readonly error = signal(false);
  /** Adaptador de la API externa. */
  private readonly servicio = inject(DivisasService);
  /** Cancela la suscripción al abandonar la vista. */
  private readonly destroyRef = inject(DestroyRef);
  /** Enlace de atribución requerido por el proveedor. */
  readonly fuente = this.servicio.fuente;

  /** Consulta bajo demanda; permite reintentar y cancela al abandonar el detalle. */
  consultar(): void {
    if (this.cargando()) return;
    this.cargando.set(true);
    this.error.set(false);
    this.cotizacion.set(null);
    this.servicio.obtener().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: dato => { this.cotizacion.set(dato); this.cargando.set(false); },
      error: () => { this.error.set(true); this.cargando.set(false); }
    });
  }

  /** Referencia en USD que se recalcula al cambiar el precio de entrada. */
  referencia(): string {
    return new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'USD' })
      .format(this.precio / this.cotizacion()!.valor);
  }

  /** Fecha del indicador en UTC, tal como se identifica el día en la API. */
  fecha(valor: string): string {
    return new Intl.DateTimeFormat('es-CL', { timeZone: 'UTC', dateStyle: 'long' }).format(new Date(valor));
  }
}
