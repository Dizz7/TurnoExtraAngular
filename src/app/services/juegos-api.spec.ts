import { TestBed } from '@angular/core/testing';
import { provideHttpClient, HttpErrorResponse } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { JuegosApi } from './juegos-api';
import { JUEGOS } from '../data/juegos';

const juego = { ...JUEGOS[0] };
const url = '/api/juegos';
describe('JuegosApi CRUD', () => {
  let api: JuegosApi;
  let http: HttpTestingController;
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    api = TestBed.inject(JuegosApi);
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => http.verify());
  it('consulta listado por GET y admite un catálogo vacío', () => {
    api.listar().subscribe(datos => expect(datos).toEqual([juego]));
    http.expectOne({url, method: 'GET'}).flush([juego]);
    api.listar().subscribe(datos => expect(datos).toEqual([]));
    http.expectOne(url).flush([]);
  });
  it('consulta un juego por identificador', () => {
    api.porId(juego.id).subscribe(datos => expect(datos).toEqual(juego));
    http.expectOne({url: url + '/' + juego.id, method: 'GET'}).flush(juego);
  });
  it('envía un juego completo e identificador explícito por POST', () => {
    api.crear(juego).subscribe(datos => expect(datos).toEqual(juego));
    const req = http.expectOne({url, method: 'POST'});
    expect(req.request.body).toEqual(juego);
    req.flush(juego, {status: 201, statusText: 'Created'});
  });
  it('envía los campos editables por PUT', () => {
    const { id, ...datos } = { ...juego, precio: 12345 };
    api.actualizar(id, datos).subscribe(res => expect(res.precio).toBe(12345));
    const req = http.expectOne({url: url + '/' + id, method: 'PUT'});
    expect(req.request.body).toEqual(datos);
    expect(req.request.body.id).toBeUndefined();
    req.flush({id, ...datos});
  });
  it('envía solo stock por PATCH', () => {
    api.actualizarStock(juego.id, 3).subscribe(res => expect(res.stock).toBe(3));
    const req = http.expectOne({url: url + '/' + juego.id, method: 'PATCH'});
    expect(req.request.body).toEqual({stock: 3});
    req.flush({...juego, stock: 3});
  });
  it('elimina por DELETE y admite una respuesta sin contenido', () => {
    api.eliminar(juego.id).subscribe(res => expect(res).toBeUndefined());
    http.expectOne({url: url + '/' + juego.id, method: 'DELETE'}).flush(null, {status: 204, statusText: 'No Content'});
  });
  for (const respuesta of [null, {}, [juego,juego], [{...juego, stock: -1}], [{...juego, categoria: 'otra'}], [{...juego, imagen: 'https://otro.example/x.png'}]]) {
    it('rechaza un catálogo inválido: ' + JSON.stringify(respuesta), () => {
      api.listar().subscribe({next: () => fail('Debía rechazar los datos'), error: e => expect(e).toEqual(jasmine.any(Error))});
      http.expectOne(url).flush(respuesta);
    });
  }
  it('rechaza la respuesta de una escritura con identificador diferente', () => {
    api.crear(juego).subscribe({next: () => fail('ID incorrecto'), error: e => expect(e.message).toContain('inválida')});
    http.expectOne(url).flush({...juego,id:'otro'});
  });
  it('propaga un 404 para que la vista muestre juego inexistente', () => {
    api.porId('ausente').subscribe({next: () => fail('No debía devolver datos'), error: (e: HttpErrorResponse) => expect(e.status).toBe(404)});
    http.expectOne(url+'/ausente').flush({}, {status:404,statusText:'Not Found'});
  });
  it('propaga un fallo de escritura sin simular éxito ni reintentar automáticamente', () => {
    api.eliminar(juego.id).subscribe({next: () => fail('No debía informar éxito'), error: (e: HttpErrorResponse) => expect(e.status).toBe(500)});
    http.expectOne(url+'/'+juego.id).flush({}, {status:500,statusText:'Error'});
    http.expectNone(url+'/'+juego.id);
  });
  it('propaga pérdida de conexión y permite una nueva consulta', () => {
    api.listar().subscribe({error: (e: HttpErrorResponse) => expect(e.status).toBe(0)});
    http.expectOne(url).error(new ProgressEvent('error'));
    api.listar().subscribe(datos => expect(datos).toEqual([juego]));
    http.expectOne(url).flush([juego]);
  });
});
