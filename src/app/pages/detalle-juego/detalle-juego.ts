import { Component, inject, signal, DestroyRef } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { JuegosApi } from '../../services/juegos-api';
import { HttpErrorResponse } from '@angular/common/http';
import { Subscription } from 'rxjs';
import { CATEGORIAS } from '../../data/categorias';
import type { Juego } from '../../models/juego';
import { ConversionDivisa } from '../../components/conversion-divisa/conversion-divisa';
import { PrecioJuego } from '../../components/precio-juego/precio-juego';
import { CarritoDemo } from '../../services/carrito-demo';

/** Detalle reutilizable que sigue el identificador de ruta y los cambios del inventario. */
@Component({
  selector: 'app-detalle-juego',
  imports: [RouterLink, PrecioJuego, ConversionDivisa],
  templateUrl: './detalle-juego.html',
  styleUrls: ['../../styles/page.css', './detalle-juego.css']
})
export class DetalleJuego {
  /** Juego encontrado en el inventario; undefined indica un identificador inexistente. */
  readonly juego = signal<Juego | undefined>(undefined);
  /** Metadatos de categorías para mostrar el enlace de regreso. */
  readonly categorias = CATEGORIAS;
  /** Estado compartido del carrito temporal de la aplicación. */
  readonly carrito = inject(CarritoDemo);

  private readonly api = inject(JuegosApi);
  private readonly destroyRef = inject(DestroyRef);
  private id = '';
  private consulta?: Subscription;
  readonly cargando = signal(false);
  readonly error = signal('');

  /** Sigue la ruta y cancela peticiones anteriores para evitar mostrar un juego equivocado. */
  constructor() {
    inject(ActivatedRoute).paramMap.pipe(takeUntilDestroyed()).subscribe(params => {
      this.id = params.get('id') ?? '';
      this.cargar();
    });
  }

  /** Consulta el detalle; distingue inexistencia (404) de un fallo de conexión. */
  cargar(): void {
    this.consulta?.unsubscribe(); this.juego.set(undefined); this.error.set(''); this.cargando.set(true);
    this.consulta = this.api.porId(this.id).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: juego => { this.juego.set(juego); this.cargando.set(false); },
      error: (e: unknown) => {
        if (!(e instanceof HttpErrorResponse && e.status === 404)) this.error.set('No pudimos consultar el juego. Inténtalo nuevamente.');
        this.cargando.set(false);
      },
    });
  }
}
