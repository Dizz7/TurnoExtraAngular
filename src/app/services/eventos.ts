import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { AgendaEventos } from '../models/evento';
import { RUTAS_JSON } from '../data/rutas-json';

/** Consulta la agenda propia publicada en GitHub Pages, sin reemplazo local silencioso. */
@Injectable({ providedIn: 'root' })
export class EventosService {
  /** Cliente de solicitudes HTTP. */
  private readonly http = inject(HttpClient);
  /**
   * Obtiene y valida la agenda remota antes de presentarla.
   * @returns Observable con eventos; comunica errores HTTP o de estructura al consumidor.
   */
  obtener(): Observable<AgendaEventos> {
    return this.http.get<AgendaEventos>(RUTAS_JSON.eventos).pipe(map(datos => {
      if (!datos || datos.esDemostracion !== true || typeof datos.actualizado !== 'string' ||
          !Number.isFinite(Date.parse(datos.actualizado)) || !Array.isArray(datos.eventos) ||
          datos.eventos.some(e => !e ||
            ![e.id, e.titulo, e.descripcion, e.lugar].every(v => typeof v === 'string' && v.trim().length > 0) ||
            typeof e.fecha !== 'string' || !/(Z|[+-]\d{2}:\d{2})$/.test(e.fecha) || !Number.isFinite(Date.parse(e.fecha)) ||
            !['encuentro', 'taller', 'torneo'].includes(e.tipo) || typeof e.gratuito !== 'boolean' ||
            typeof e.imagen !== 'string' || !/^img\/juegos\/[a-z0-9-]+\.(png|jpg|webp)$/.test(e.imagen)) ||
          new Set(datos.eventos.map(e => e.id)).size !== datos.eventos.length) {
        throw new Error('Formato de agenda inválido.');
      }
      return datos;
    }));
  }
}
