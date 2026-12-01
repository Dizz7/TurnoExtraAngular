import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { ConversionDivisa } from './conversion-divisa';

const url = 'https://indicadores.cl/api/v1/dolar.json';
const respuesta = { indicador: 'dolar', unidad: 'pesos', valor: 1000, fecha: '2026-11-30' };

describe('Conversión informativa de divisas', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] }));
  afterEach(() => TestBed.inject(HttpTestingController).verify());

  function crear() {
    const fixture = TestBed.createComponent(ConversionDivisa);
    fixture.componentRef.setInput('precio', 20000);
    fixture.detectChanges();
    return fixture;
  }

  it('consulta bajo demanda, evita duplicados y convierte con el valor vigente publicado', () => {
    const f = crear();
    const http = TestBed.inject(HttpTestingController);
    http.expectNone(url);
    f.componentInstance.consultar();
    f.componentInstance.consultar();
    f.detectChanges();
    expect(f.nativeElement.textContent).toContain('Consultando');
    expect(f.nativeElement.querySelector('button').disabled).toBeTrue();
    const peticion = http.expectOne(url);
    expect(peticion.request.method).toBe('GET');
    peticion.flush(respuesta);
    f.detectChanges();
    expect(f.componentInstance.cotizacion()?.valor).toBe(1000);
    expect(f.componentInstance.referencia()).toContain('20');
    expect(f.nativeElement.textContent).toContain('30 de noviembre de 2026');
    expect(f.nativeElement.textContent).toContain('La compra se calcula en CLP');
    f.componentRef.setInput('precio', 30000);
    f.detectChanges();
    expect(f.componentInstance.referencia()).toContain('30');
    http.expectNone(url);
  });

  it('permite reintentar un fallo de la API sin bloquear la compra', () => {
    const f = crear();
    const http = TestBed.inject(HttpTestingController);
    f.componentInstance.consultar();
    http.expectOne(url).flush({}, { status: 503, statusText: 'Unavailable' });
    f.detectChanges();
    expect(f.nativeElement.textContent).toContain('Puedes continuar comprando en CLP');
    expect(f.nativeElement.querySelector('button').disabled).toBeFalse();
    f.componentInstance.consultar();
    http.expectOne(url).flush(respuesta);
    expect(f.componentInstance.error()).toBeFalse();
    expect(f.componentInstance.cotizacion()).not.toBeNull();
  });

  for (const datos of [null, {}, { ...respuesta, indicador: 'uf' },
    { ...respuesta, unidad: 'Dólar' },
    { ...respuesta, valor: 0 },
    { ...respuesta, fecha: '2026-02-30' }]) {
    it('rechaza una respuesta incompleta o una tasa inválida: ' + JSON.stringify(datos), () => {
      const f = crear();
      f.componentInstance.consultar();
      TestBed.inject(HttpTestingController).expectOne(url).flush(datos);
      expect(f.componentInstance.error()).toBeTrue();
      expect(f.componentInstance.cotizacion()).toBeNull();
    });
  }

  it('cancela la consulta al abandonar el componente', () => {
    const f = crear();
    f.componentInstance.consultar();
    const peticion = TestBed.inject(HttpTestingController).expectOne(url);
    f.destroy();
    expect(peticion.cancelled).toBeTrue();
  });
  it('cancela al superar diez segundos y permite reintentar', () => {
    jasmine.clock().install();
    try {
      const f = crear();
      const http = TestBed.inject(HttpTestingController);
      f.componentInstance.consultar();
      const peticion = http.expectOne(url);
      jasmine.clock().tick(10001);
      f.detectChanges();
      expect(peticion.cancelled).toBeTrue();
      expect(f.componentInstance.cargando()).toBeFalse();
      expect(f.nativeElement.textContent).toContain('Reintentar conversión');
      f.componentInstance.consultar();
      http.expectOne(url).flush(respuesta);
      expect(f.componentInstance.error()).toBeFalse();
      f.destroy();
    } finally {
      jasmine.clock().uninstall();
    }
  });
  it('no conserva una cotización anterior cuando falla la actualización por conexión', () => {
    const f = crear();
    const http = TestBed.inject(HttpTestingController);
    f.componentInstance.consultar();
    http.expectOne(url).flush(respuesta);
    f.componentInstance.consultar();
    http.expectOne(url).error(new ProgressEvent('error'));
    f.detectChanges();
    expect(f.componentInstance.cotizacion()).toBeNull();
    expect(f.componentInstance.cargando()).toBeFalse();
    expect(f.nativeElement.textContent).not.toContain('Aproximadamente');
    expect(f.nativeElement.querySelector('button').disabled).toBeFalse();
  });
});
