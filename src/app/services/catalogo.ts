import { Injectable, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { Juego } from '../models/juego';
import { JuegosApi } from './juegos-api';

/** Catálogo compartido obtenido de JSON Server, sin sustitución por datos estáticos. */
@Injectable({providedIn:'root'})
export class Catalogo {
  private readonly api = inject(JuegosApi);
  private readonly estado = signal<Juego[]>([]);
  readonly juegos = this.estado.asReadonly();
  readonly cargando = signal(false);
  readonly error = signal('');
  private pendiente?: Promise<Juego[]>;

  /** Actualiza el inventario y comparte una consulta pendiente entre consumidores. */
  cargar(): Promise<Juego[]> {
    if (this.pendiente) return this.pendiente;
    this.cargando.set(true); this.error.set(''); this.estado.set([]);
    this.pendiente = firstValueFrom(this.api.listar()).then(juegos => {
      this.estado.set(juegos); return juegos;
    }).catch(error => {
      this.error.set('No pudimos cargar el catálogo. Revisa la conexión con la API y reintenta.');
      throw error;
    }).finally(() => { this.cargando.set(false); this.pendiente = undefined; });
    return this.pendiente;
  }
}
