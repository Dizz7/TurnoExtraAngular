import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { Juego, NuevoJuego, DatosJuego } from '../models/juego';
import { CATEGORIAS } from '../data/categorias';

/** Adaptador REST del catálogo. Propaga errores HTTP para que la vista permita reintentar.
 * No sustituye respuestas fallidas por el catálogo estático ni implementa autorización de servidor.
 */
@Injectable({ providedIn: 'root' })
export class JuegosApi {
  /** Ruta del mismo origen: proxy Angular en desarrollo y NGINX en Docker. */
  private readonly url = '/api/juegos';
  /** Cliente HTTP configurado en la aplicación. */
  private readonly http = inject(HttpClient);

  /** Consulta el catálogo; un arreglo vacío es válido y los identificadores deben ser únicos. */
  listar(): Observable<Juego[]> {
    return this.http.get<unknown>(this.url).pipe(map(datos => {
      if (!Array.isArray(datos)) throw new Error('Catálogo inválido.');
      const juegos = datos.map(dato => this.validar(dato));
      if (new Set(juegos.map(j => j.id)).size !== juegos.length) throw new Error('Identificadores duplicados.');
      return juegos;
    }));
  }

  /** Consulta un juego; un 404 se comunica al consumidor como error HTTP. */
  porId(id: string): Observable<Juego> {
    return this.http.get<unknown>(this.ruta(id)).pipe(map(dato => this.validar(dato, id)));
  }

  /** Registra un juego con identificador de texto explícito. */
  crear(juego: NuevoJuego): Observable<Juego> {
    return this.http.post<unknown>(this.url, juego).pipe(map(dato => this.validar(dato, juego.id)));
  }

  /** Reemplaza todos los campos editables conservando el identificador de la ruta. */
  actualizar(id: string, datos: DatosJuego): Observable<Juego> {
    return this.http.put<unknown>(this.ruta(id), datos).pipe(map(dato => this.validar(dato, id)));
  }

  /** Modifica únicamente el stock; las validaciones de entrada pertenecen al formulario. */
  actualizarStock(id: string, stock: number): Observable<Juego> {
    return this.http.patch<unknown>(this.ruta(id), { stock }).pipe(map(dato => this.validar(dato, id)));
  }

  /** Elimina un juego; devuelve void independientemente del cuerpo de respuesta. */
  eliminar(id: string): Observable<void> {
    return this.http.delete<unknown>(this.ruta(id)).pipe(map(() => undefined));
  }

  /** Codifica el identificador como un solo segmento de URL. */
  private ruta(id: string): string {
    return `${this.url}/${encodeURIComponent(id)}`;
  }

  /** Comprueba datos externos antes de entregarlos a la interfaz.
   * @throws Si faltan campos, hay valores inválidos o el identificador no corresponde a la petición.
   */
  private validar(dato: unknown, id?: string): Juego {
    const j = dato as Juego | null;
    if (!j || typeof j.id !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(j.id) ||
        (id !== undefined && j.id !== id) ||
        typeof j.nombre !== 'string' || !j.nombre.trim() ||
        typeof j.descripcion !== 'string' || !j.descripcion.trim() ||
        typeof j.categoria !== 'string' || !Object.hasOwn(CATEGORIAS, j.categoria) ||
        !Number.isSafeInteger(j.precio) || j.precio < 0 ||
        !Number.isSafeInteger(j.anterior) || j.anterior < 0 ||
        !Number.isInteger(j.stock) || j.stock < 0 || j.stock > 9999 ||
        typeof j.imagen !== 'string' || !/^img\/juegos\/[a-z0-9-]+\.(png|jpg|webp)$/.test(j.imagen)) {
      throw new Error('Respuesta de juego inválida.');
    }
    return j;
  }
}
