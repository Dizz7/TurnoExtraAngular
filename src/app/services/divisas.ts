import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, timeout } from 'rxjs';
import { CotizacionDolar } from '../models/divisa';

/** Consulta pública sin credenciales; no modifica precios ni totales de compra. */
@Injectable({ providedIn: 'root' })
export class DivisasService {
  /** Endpoint externo del dólar observado. */
  readonly endpoint = 'https://indicadores.cl/api/v1/dolar.json';
  /** Atribución exigida por el proveedor. */
  readonly fuente = 'https://indicadores.cl/api/';
  /** Cliente HTTP; la petición no envía credenciales ni información de compra. */
  private readonly http = inject(HttpClient);

  /**
   * Obtiene el valor vigente publicado y valida indicador, unidad, fecha e importe.
   * @returns Cotización válida; propaga errores HTTP, de formato o de espera superior a diez segundos.
   */
  obtener(): Observable<CotizacionDolar> {
    return this.http.get<unknown>(this.endpoint).pipe(timeout(10000), map(respuesta => {
      const datos = respuesta as { indicador?: unknown; unidad?: unknown; valor?: unknown; fecha?: unknown } | null;
      if (!datos || datos.indicador !== 'dolar' || datos.unidad !== 'pesos' ||
          typeof datos.valor !== 'number' || !Number.isFinite(datos.valor) || datos.valor <= 0 ||
          typeof datos.fecha !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(datos.fecha) ||
          !Number.isFinite(Date.parse(datos.fecha)) ||
          new Date(datos.fecha).toISOString().slice(0, 10) !== datos.fecha) {
        throw new Error('Cotización inválida.');
      }
      return { valor: datos.valor, fecha: datos.fecha } as CotizacionDolar;
    }));
  }
}
