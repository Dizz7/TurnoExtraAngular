import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { Estadisticas } from '../models/estadisticas';
import { RUTAS_JSON } from '../data/rutas-json';
import { CATEGORIAS } from '../data/categorias';

/** Consulta estadísticas ficticias del archivo público; no contiene datos privados. */
@Injectable({ providedIn: 'root' })
export class EstadisticasService {
  /** Cliente HTTP configurado en la aplicación. */
  private readonly http = inject(HttpClient);

  /**
   * Consulta y comprueba la estructura del resumen estático.
   * @returns Observable con estadísticas válidas; propaga errores HTTP o de formato.
   */
  obtener(): Observable<Estadisticas> {
    return this.http.get<Estadisticas>(RUTAS_JSON.estadisticas).pipe(map(datos => {
      if (!datos || datos.esDemostracion !== true || datos.moneda !== 'CLP' ||
          !/^\d{4}-(0[1-9]|1[0-2])$/.test(datos.periodo) ||
          typeof datos.actualizado !== 'string' || !Number.isFinite(Date.parse(datos.actualizado)) ||
          !Number.isInteger(datos.pedidos) || datos.pedidos < 0 ||
          !Number.isInteger(datos.clientes) || datos.clientes < 0 ||
          !Array.isArray(datos.ventasPorCategoria) ||
          datos.ventasPorCategoria.some(v => !v || !Object.hasOwn(CATEGORIAS, v.categoria) ||
            !Number.isInteger(v.unidades) || v.unidades < 0 ||
            !Number.isFinite(v.ingresos) || v.ingresos < 0) ||
          new Set(datos.ventasPorCategoria.map(v => v.categoria)).size !== datos.ventasPorCategoria.length) {
        throw new Error('Formato de estadísticas inválido.');
      }
      return datos;
    }));
  }
}
