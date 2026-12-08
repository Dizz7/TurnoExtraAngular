import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import { DetalleJuego } from './detalle-juego';
import { JUEGOS } from '../../data/juegos';

describe('Detalle de juego HTTP', () => {
  let ruta: BehaviorSubject<ReturnType<typeof convertToParamMap>>;
  let http: HttpTestingController;
  beforeEach(() => {
    ruta = new BehaviorSubject(convertToParamMap({id:'wingspan'}));
    TestBed.configureTestingModule({providers:[provideRouter([]),provideHttpClient(),provideHttpClientTesting(),{provide:ActivatedRoute,useValue:{paramMap:ruta}}]});
    http=TestBed.inject(HttpTestingController);
  });
  afterEach(() => http.verify());
  it('muestra carga y permite reintentar un fallo sin confundirlo con inexistencia', () => {
    const f=TestBed.createComponent(DetalleJuego);f.detectChanges();expect(f.nativeElement.textContent).toContain('Cargando juego');
    http.expectOne('/api/juegos/wingspan').flush({}, {status:503,statusText:'Unavailable'});f.detectChanges();
    expect(f.nativeElement.textContent).toContain('Reintentar');expect(f.nativeElement.textContent).not.toContain('Juego no encontrado');
    f.componentInstance.cargar();http.expectOne('/api/juegos/wingspan').flush(JUEGOS[0]);f.detectChanges();expect(f.nativeElement.querySelector('h1').textContent).toBe('Wingspan');
  });
  it('muestra juego inexistente ante un 404', () => {
    const f=TestBed.createComponent(DetalleJuego);http.expectOne('/api/juegos/wingspan').flush({}, {status:404,statusText:'Not Found'});f.detectChanges();
    expect(f.nativeElement.textContent).toContain('Juego no encontrado');
  });
  it('cancela consultas anteriores al cambiar de juego o abandonar la vista', () => {
    const f=TestBed.createComponent(DetalleJuego);const anterior=http.expectOne('/api/juegos/wingspan');
    ruta.next(convertToParamMap({id:'kurruf'}));expect(anterior.cancelled).toBeTrue();
    const siguiente=http.expectOne('/api/juegos/kurruf');f.destroy();expect(siguiente.cancelled).toBeTrue();
  });
});
