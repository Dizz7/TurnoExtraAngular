import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { PanelEstadisticas } from './panel-estadisticas';
import { RUTAS_JSON } from '../../data/rutas-json';

const resumen = { esDemostracion: true, periodo: '2026-11', actualizado: '2026-12-01', moneda: 'CLP', pedidos: 3, clientes: 2,
  ventasPorCategoria: [{ categoria: 'estrategia', unidades: 4, ingresos: 10000 }, { categoria: 'fiesta', unidades: 2, ingresos: 5000 }] };

describe('Panel de estadísticas HTTP', () => {
  let http: HttpTestingController;
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => http.verify());
  function crear() { const f = TestBed.createComponent(PanelEstadisticas); f.detectChanges(); return f; }
  it('solicita el JSON por GET, muestra carga y calcula totales desde la respuesta', () => {
    const f = crear();
    expect(f.nativeElement.textContent).toContain('Cargando estadísticas');
    const req = http.expectOne(RUTAS_JSON.estadisticas);
    expect(req.request.method).toBe('GET');
    req.flush(resumen); f.detectChanges();
    expect(f.componentInstance.ingresos()).toBe(15000);
    expect(f.componentInstance.unidades()).toBe(6);
    expect(f.nativeElement.querySelectorAll('tbody tr').length).toBe(2);
    expect(f.nativeElement.textContent).toContain('Datos ficticios');
    expect(f.nativeElement.textContent).toContain('Estrategia');
  });
  it('muestra ausencia de datos sin confundirla con un error', () => {
    const f = crear(); http.expectOne(RUTAS_JSON.estadisticas).flush({...resumen, ventasPorCategoria: []}); f.detectChanges();
    expect(f.nativeElement.textContent).toContain('No hay estadísticas');
    expect(f.nativeElement.querySelector('[role="alert"]')).toBeNull();
  });
  it('permite reintentar tras un error HTTP', () => {
    const f = crear(); http.expectOne(RUTAS_JSON.estadisticas).flush('Error', {status: 500, statusText: 'Error'}); f.detectChanges();
    expect(f.nativeElement.querySelector('[role="alert"]')).not.toBeNull();
    f.nativeElement.querySelector('button').click();
    http.expectOne(RUTAS_JSON.estadisticas).flush(resumen); f.detectChanges();
    expect(f.componentInstance.error()).toBe('');
    expect(f.nativeElement.querySelector('table')).not.toBeNull();
  });
  it('rechaza respuestas con categorías desconocidas', () => {
    const f = crear(); http.expectOne(RUTAS_JSON.estadisticas).flush({...resumen, ventasPorCategoria: [{categoria: 'otra', unidades: 1, ingresos: 1}]}); f.detectChanges();
    expect(f.componentInstance.datos()).toBeNull();
    expect(f.nativeElement.querySelector('[role="alert"]')).not.toBeNull();
  });
  it('evita solicitudes simultáneas y cancela al destruirse', () => {
    const f = crear(); f.componentInstance.cargar();
    const req = http.expectOne(RUTAS_JSON.estadisticas);
    f.destroy(); expect(req.cancelled).toBeTrue();
  });
  for (const datos of [
    { ...resumen, pedidos: -1 },
    { ...resumen, ventasPorCategoria: [resumen.ventasPorCategoria[0], resumen.ventasPorCategoria[0]] },
    { ...resumen, ventasPorCategoria: [{ categoria: 'estrategia', unidades: 1, ingresos: -100 }] }
  ]) {
    it('rechaza totales inválidos o categorías repetidas: ' + JSON.stringify(datos), () => {
      const f = crear();
      http.expectOne(RUTAS_JSON.estadisticas).flush(datos);
      f.detectChanges();
      expect(f.componentInstance.datos()).toBeNull();
      expect(f.componentInstance.cargando()).toBeFalse();
      expect(f.nativeElement.querySelector('[role="alert"]')).not.toBeNull();
    });
  }
  it('retira los resultados previos cuando una recarga falla por conexión', () => {
    const f = crear();
    http.expectOne(RUTAS_JSON.estadisticas).flush(resumen);
    f.componentInstance.cargar();
    http.expectOne(RUTAS_JSON.estadisticas).error(new ProgressEvent('error'));
    f.detectChanges();
    expect(f.componentInstance.ingresos()).toBe(0);
    expect(f.componentInstance.unidades()).toBe(0);
    expect(f.nativeElement.querySelector('table')).toBeNull();
    expect(f.nativeElement.querySelector('button').disabled).toBeFalse();
  });
});
