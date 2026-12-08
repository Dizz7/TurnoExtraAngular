import { of, throwError } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';
import { JuegosApi } from '../services/juegos-api';
import { JUEGOS } from '../data/juegos';
/** Fuente aislada para pruebas de presentación; las pruebas HTTP cubren el adaptador real. */
export const juegosDePrueba = () => ({provide: JuegosApi, useValue: {
  listar: () => of(JUEGOS.map(j => ({...j}))),
  porId: (id: string) => {
    const j=JUEGOS.find(j => j.id===id);
    return j ? of({...j}) : throwError(() => new HttpErrorResponse({status:404}));
  },
}});
