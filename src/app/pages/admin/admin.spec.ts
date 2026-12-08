import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { Admin } from './admin';
import { Auth } from '../../services/auth';
import { JUEGOS } from '../../data/juegos';

const url = '/api/juegos';
const original = {...JUEGOS[0]};
describe('Mantenedor administrativo REST', () => {
  let http: HttpTestingController;
  let esAdmin: ReturnType<typeof signal<boolean>>;
  beforeEach(() => {
    esAdmin = signal(true);
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting(), {provide: Auth, useValue: {esAdmin}}] });
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => http.verify());
  function crear() {
    const f = TestBed.createComponent(Admin);
    f.detectChanges();
    http.expectOne('assets/data/estadisticas.json').flush({esDemostracion:true,periodo:'2026-12',actualizado:'2026-12-08',moneda:'CLP',pedidos:0,clientes:0,ventasPorCategoria:[]});
    return f;
  }
  it('muestra carga, listado y catálogo vacío', () => {
    const f=crear(); expect(f.nativeElement.textContent).toContain('Cargando juegos');
    http.expectOne(url).flush([original]);f.detectChanges();
    expect(f.nativeElement.querySelectorAll('article').length).toBe(1);
    f.componentInstance.cargar();http.expectOne(url).flush([]);f.detectChanges();
    expect(f.nativeElement.textContent).toContain('No hay juegos');
  });
  it('rechaza campos inválidos y un identificador repetido sin enviar POST', () => {
    const f=crear(),c=f.componentInstance;http.expectOne(url).flush([original]);
    c.formulario.setValue({...original,id:'nuevo',nombre:' ',precio:-1,stock:1.5});c.guardar();
    expect(c.formulario.invalid).toBeTrue();http.expectNone(url);
    c.formulario.setValue(original);c.guardar();expect(c.error()).toContain('Ya existe');http.expectNone(url);
  });
  it('crea, evita doble envío y actualiza el listado tras confirmación HTTP', () => {
    const f=crear(),c=f.componentInstance;http.expectOne(url).flush([original]);
    const nuevo={...original,id:'prueba',nombre:'Prueba'};c.formulario.setValue(nuevo);c.guardar();c.guardar();f.detectChanges();
    expect(f.nativeElement.querySelector('fieldset').disabled).toBeTrue();
    const req=http.expectOne({url,method:'POST'});expect(req.request.body).toEqual(nuevo);
    expect(c.juegos().length).toBe(1);req.flush(nuevo);
    expect(c.juegos().length).toBe(2);expect(c.mensaje()).toContain('creado');expect(c.formulario.pristine).toBeTrue();
  });
  it('edita con PUT e identificador inmutable', () => {
    const f=crear(),c=f.componentInstance;http.expectOne(url).flush([original]);
    c.editar(original);expect(c.formulario.controls.id.disabled).toBeTrue();
    c.formulario.controls.precio.setValue(100);c.guardar();
    const req=http.expectOne({url:url+'/'+original.id,method:'PUT'});
    expect(req.request.body.id).toBeUndefined();expect(req.request.body.precio).toBe(100);
    req.flush({...original,precio:100});expect(c.juegos()[0].precio).toBe(100);
  });
  it('conserva la edición y no muestra éxito al fallar un guardado', () => {
    const f=crear(),c=f.componentInstance;http.expectOne(url).flush([original]);c.editar(original);
    c.formulario.controls.nombre.setValue('Editado');c.guardar();
    http.expectOne(url+'/'+original.id).flush({}, {status:500,statusText:'Error'});
    expect(c.formulario.controls.nombre.value).toBe('Editado');expect(c.mensaje()).toBe('');expect(c.guardando()).toBeFalse();expect(c.juegos()[0].nombre).toBe(original.nombre);
  });
  it('exige confirmación antes de DELETE y permite cancelar', () => {
    const f=crear(),c=f.componentInstance;http.expectOne(url).flush([original]);
    c.solicitarEliminar(original);http.expectNone(url+'/'+original.id);
    c.pendiente.set(null);c.eliminar();http.expectNone(url+'/'+original.id);
    c.solicitarEliminar(original);c.eliminar();c.eliminar();
    http.expectOne({url:url+'/'+original.id,method:'DELETE'}).flush({});
    expect(c.juegos()).toEqual([]);expect(c.pendiente()).toBeNull();
  });
  it('no quita un juego cuando falla DELETE', () => {
    const f=crear(),c=f.componentInstance;http.expectOne(url).flush([original]);c.solicitarEliminar(original);c.eliminar();
    http.expectOne(url+'/'+original.id).flush({}, {status:500,statusText:'Error'});
    expect(c.juegos()).toEqual([original]);expect(c.guardando()).toBeFalse();expect(c.mensaje()).toBe('');
  });
  it('permite reintentar la carga y bloquea guardado mientras falla', () => {
    const f=crear(),c=f.componentInstance;http.expectOne(url).error(new ProgressEvent('error'));
    c.formulario.setValue(original);c.guardar();http.expectNone(url);
    c.cargar();http.expectOne(url).flush([]);expect(c.cargado()).toBeTrue();expect(c.error()).toBe('');
  });
  it('bloquea las operaciones si se pierde el rol administrador', () => {
    const f=crear(),c=f.componentInstance;http.expectOne(url).flush([original]);c.editar(original);c.solicitarEliminar(original);
    esAdmin.set(false);c.guardar();c.eliminar();c.cargar();
    http.expectNone(url);http.expectNone(url+'/'+original.id);expect(c.error()).toContain('Solo el administrador');
  });
  it('envía números aunque los controles HTML entreguen texto', () => {
    const f=crear(),c=f.componentInstance;http.expectOne(url).flush([]);
    c.formulario.setValue({...original,id:'prueba-dom'});f.detectChanges();
    for (const [id,valor] of [['precio','15000'],['anterior','20000'],['stock','4']]) {
      const input=f.nativeElement.querySelector('#juego-'+id) as HTMLInputElement;
      input.value=valor;input.dispatchEvent(new Event('input'));
    }
    c.guardar();const req=http.expectOne(url);
    expect(req.request.body.precio).toBe(15000);expect(req.request.body.anterior).toBe(20000);expect(req.request.body.stock).toBe(4);
    req.flush(req.request.body);expect(c.error()).toBe('');
  });

  it('no restaura sin confirmación y permite cancelar desde la pantalla', () => {
    const f=crear(),c=f.componentInstance;http.expectOne(url).flush([original]);
    c.restaurarEjemplos();http.expectNone(url);f.detectChanges();
    const boton=(texto:string) => Array.from(f.nativeElement.querySelectorAll('button') as NodeListOf<HTMLButtonElement>).find(b=>b.textContent?.trim()===texto)!;
    boton('Restaurar datos de ejemplo').click();f.detectChanges();
    expect(c.confirmarRestauracion()).toBeTrue();http.expectNone(url);
    boton('Cancelar restauración').click();c.restaurarEjemplos();http.expectNone(url);
  });
  it('recupera eliminados, reinicia ejemplos y conserva personalizados sin duplicar envíos', () => {
    const f=crear(),c=f.componentInstance;http.expectOne(url).flush([]);
    const personalizado={...original,id:'personalizado'};
    c.solicitarRestauracion();c.restaurarEjemplos();c.restaurarEjemplos();
    http.expectOne({url,method:'GET'}).flush([{...original,stock:0},personalizado]);
    expect(c.guardando()).toBeTrue();
    for (const j of JUEGOS) {
      const req=http.expectOne({url:j.id===original.id?url+'/'+j.id:url,method:j.id===original.id?'PUT':'POST'});
      expect(req.request.body.stock).toBe(10);req.flush({...j});
    }
    http.expectOne({url,method:'GET'}).flush([...JUEGOS,personalizado]);
    expect(c.juegos().length).toBe(13);expect(c.juegos()).toContain(personalizado);
    expect(c.juegos().some(j=>j.id==='pictionary')).toBeTrue();
    expect(c.guardando()).toBeFalse();expect(c.mensaje()).toContain('12 juegos');
  });
  it('informa una restauración parcial y detiene las escrituras al fallar', () => {
    const f=crear(),c=f.componentInstance;http.expectOne(url).flush([]);
    c.solicitarRestauracion();c.restaurarEjemplos();http.expectOne(url).flush([]);
    http.expectOne(url).flush({...JUEGOS[0]});
    http.expectOne(url).flush({}, {status:500,statusText:'Error'});
    http.expectNone(url);expect(c.error()).toContain('cambios parciales');
    expect(c.mensaje()).toBe('');expect(c.guardando()).toBeFalse();expect(c.cargado()).toBeFalse();
  });
  it('rechaza restaurar si se pierde el rol administrador', () => {
    const f=crear(),c=f.componentInstance;http.expectOne(url).flush([]);
    c.solicitarRestauracion();esAdmin.set(false);c.restaurarEjemplos();
    http.expectNone(url);expect(c.error()).toContain('Solo el administrador');
  });

});
