import { provideRouter } from '@angular/router';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { Auth } from './auth';
import { Catalogo } from './catalogo';
import { CarritoDemo } from './carrito-demo';
import { Pago } from '../pages/pago/pago';
import { cuentasDePrueba } from '../testing/almacen-pruebas';
import { JUEGOS } from '../data/juegos';
const url='/api/juegos';
describe('Compra con inventario REST', () => {
  let http:HttpTestingController, carrito:CarritoDemo;
  beforeEach(async () => {
    TestBed.configureTestingModule({providers:[provideRouter([]),provideHttpClient(),provideHttpClientTesting(),...cuentasDePrueba()]});
    http=TestBed.inject(HttpTestingController);carrito=TestBed.inject(CarritoDemo);
    const auth=TestBed.inject(Auth);await auth.preparado;await auth.ingresar('cliente@turnoextra.demo','Cliente123');
  });
  afterEach(() => http.verify());
  const turno=async()=> { for(let n=0;n<8;n++) await Promise.resolve(); };
  function pago() { const f=TestBed.createComponent(Pago);f.componentInstance.acepto.setValue(true);return f; }
  it('agrupa productos y respeta el stock al cambiar cantidades', () => {
    const j={...JUEGOS[0],stock:2};carrito.agregar(j);carrito.agregar(j);carrito.agregar(j);
    expect(carrito.cantidadCarrito()).toBe(2);carrito.cambiar(j.id,3);expect(carrito.total()).toBe(j.precio*2);
    carrito.quitar(j.id);expect(carrito.total()).toBe(0);
  });
  it('carga desde la API y comparte peticiones pendientes sin datos estáticos', async () => {
    const c=TestBed.inject(Catalogo);expect(c.juegos()).toEqual([]);
    const a=c.cargar(),b=c.cargar();expect(a).toBe(b);http.expectOne(url).flush(JUEGOS);await a;
    expect(c.juegos().length).toBe(12);expect(c.cargando()).toBeFalse();
  });
  it('un fallo de catálogo retira datos anteriores y permite reintentar', async () => {
    const c=TestBed.inject(Catalogo);const a=c.cargar();http.expectOne(url).flush(JUEGOS);await a;
    const b=c.cargar();http.expectOne(url).flush({}, {status:503,statusText:'Unavailable'});await expectAsync(b).toBeRejected();
    expect(c.juegos()).toEqual([]);expect(c.error()).not.toBe('');
    const d=c.cargar();http.expectOne(url).flush([]);await d;expect(c.error()).toBe('');
  });
  it('exige aceptación y sesión antes de consultar o escribir', async () => {
    carrito.agregar(JUEGOS[0]);const f=pago();f.componentInstance.acepto.setValue(false);await f.componentInstance.pagar();http.expectNone(url);
    f.componentInstance.acepto.setValue(true);TestBed.inject(Auth).salir();await f.componentInstance.pagar();http.expectNone(url);
  });
  it('persiste stock antes del comprobante y evita doble envío', async () => {
    carrito.agregar(JUEGOS[0]);const f=pago(),c=f.componentInstance;
    const compra=c.pagar();await c.pagar();await pago().componentInstance.pagar();http.expectOne(url).flush(JUEGOS);await turno();
    expect(c.comprobante).toBeUndefined();expect(carrito.total()).toBe(JUEGOS[0].precio);
    const req=http.expectOne({url:url+'/wingspan',method:'PATCH'});expect(req.request.body).toEqual({stock:9});req.flush({...JUEGOS[0],stock:9});await compra;
    expect(c.comprobante?.total).toBe(JUEGOS[0].precio);expect(carrito.total()).toBe(0);await c.pagar();http.expectNone(url);
  });
  it('recalcula precios y exige nueva confirmación sin descontar stock', async () => {
    carrito.agregar(JUEGOS[0]);const c=pago().componentInstance;const compra=c.pagar();
    http.expectOne(url).flush([{...JUEGOS[0],precio:1000}]);await compra;
    expect(carrito.total()).toBe(1000);expect(c.acepto.value).toBeFalse();expect(c.comprobante).toBeUndefined();http.expectNone(url+'/wingspan');
  });
  it('retira juegos eliminados o agotados y reduce cantidades disponibles', () => {
    carrito.agregar(JUEGOS[0]);carrito.agregar(JUEGOS[0]);carrito.agregar(JUEGOS[1]);carrito.agregar(JUEGOS[2]);
    expect(carrito.reconciliar([{...JUEGOS[0],stock:1},{...JUEGOS[1],stock:0}])).toBeTrue();
    expect(carrito.lineas().length).toBe(1);expect(carrito.cantidadCarrito()).toBe(1);
  });
  it('muestra el aviso aunque todos los juegos desaparezcan antes de pagar', async () => {
    carrito.agregar(JUEGOS[0]);const f=pago();const compra=f.componentInstance.pagar();http.expectOne(url).flush([]);await compra;f.detectChanges();
    expect(f.nativeElement.textContent).toContain('disponibilidad cambió');expect(f.componentInstance.comprobante).toBeUndefined();
  });
  it('un error GET conserva el carrito y no bloquea un futuro reintento', async () => {
    carrito.agregar(JUEGOS[0]);const c=pago().componentInstance;const compra=c.pagar();http.expectOne(url).error(new ProgressEvent('error'));await compra;
    expect(carrito.cantidadCarrito()).toBe(1);expect(carrito.revisionNecesaria()).toBeFalse();expect(c.procesando()).toBeFalse();
  });
  it('no emite comprobante si falla una segunda escritura y bloquea pagos posteriores', async () => {
    carrito.agregar(JUEGOS[0]);carrito.agregar(JUEGOS[1]);const c=pago().componentInstance;const compra=c.pagar();http.expectOne(url).flush(JUEGOS);await turno();
    http.expectOne(url+'/wingspan').flush({...JUEGOS[0],stock:9});await turno();
    http.expectOne(url+'/kurruf').flush({}, {status:500,statusText:'Error'});await compra;
    expect(c.comprobante).toBeUndefined();expect(carrito.cantidadCarrito()).toBe(2);expect(carrito.revisionNecesaria()).toBeTrue();
    const otro=pago().componentInstance;await otro.pagar();http.expectNone(url);expect(otro.error).toContain('revisión');
  });
  it('envía el formulario sin recargar y muestra el comprobante tras completar HTTP', async () => {
    carrito.agregar(JUEGOS[0]);const f=pago();f.detectChanges();const evento=new Event('submit',{bubbles:true,cancelable:true});
    f.nativeElement.querySelector('form').dispatchEvent(evento);expect(evento.defaultPrevented).toBeTrue();
    http.expectOne(url).flush(JUEGOS);await turno();http.expectOne(url+'/wingspan').flush({...JUEGOS[0],stock:9});await turno();f.detectChanges();
    expect(f.nativeElement.textContent).toContain('¡Compra simulada exitosa!');
  });
});
