import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { Eventos } from './eventos';
import { RUTAS_JSON } from '../../data/rutas-json';
import { routes } from '../../app.routes';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
const evento = { id: 'taller', titulo: 'Taller de juegos', descripcion: 'Actividad ficticia', lugar: 'Lugar ficticio', fecha: '2026-12-19T11:00:00-03:00', imagen: 'img/juegos/catan.png', tipo: 'taller', gratuito: true };
const agenda = { esDemostracion: true, actualizado: '2026-12-01', eventos: [evento] };
describe('Agenda remota de eventos', () => {
  let http: HttpTestingController;
  beforeEach(() => { TestBed.configureTestingModule({providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter(routes)]}); http = TestBed.inject(HttpTestingController); });
  afterEach(() => http.verify());
  function crear() { const f = TestBed.createComponent(Eventos); f.detectChanges(); return f; }
  it('consulta la URL remota por GET y muestra la agenda', () => {
    const f = crear(); expect(f.nativeElement.textContent).toContain('Cargando eventos');
    const req = http.expectOne('https://dizz7.github.io/TurnoExtraAngular/assets/data/eventos.json');
    expect(req.request.method).toBe('GET'); req.flush(agenda); f.detectChanges();
    expect(f.nativeElement.querySelector('h2').textContent).toBe(evento.titulo);
    expect(f.nativeElement.querySelector('img').getAttribute('src')).toBe(evento.imagen);
    expect(f.nativeElement.textContent).toContain('Agenda ficticia');
    expect(f.nativeElement.querySelector('time').textContent).toContain('11:00');
  });
  it('muestra una agenda vacía', () => { const f = crear(); http.expectOne(RUTAS_JSON.eventos).flush({...agenda,eventos:[]}); f.detectChanges(); expect(f.nativeElement.textContent).toContain('No hay eventos'); });
  it('permite reintentar un error sin sustituir la fuente por datos locales', () => {
    const f = crear(); http.expectOne(RUTAS_JSON.eventos).flush('Error', {status:503,statusText:'Unavailable'}); f.detectChanges();
    expect(f.nativeElement.querySelector('[role="alert"]')).not.toBeNull();
    f.nativeElement.querySelector('button').click(); http.expectOne(RUTAS_JSON.eventos).flush(agenda); f.detectChanges();
    expect(f.nativeElement.querySelectorAll('article').length).toBe(1);
  });
  it('rechaza identificadores duplicados y no presenta tarjetas', () => { const f = crear(); http.expectOne(RUTAS_JSON.eventos).flush({...agenda,eventos:[evento,evento]}); f.detectChanges(); expect(f.componentInstance.error()).not.toBe(''); expect(f.nativeElement.querySelector('article')).toBeNull(); });
  it('rechaza imágenes externas o rutas ajenas al catálogo', () => { const f = crear(); http.expectOne(RUTAS_JSON.eventos).flush({...agenda,eventos:[{...evento,imagen:'https://otro.example/imagen.png'}]}); f.detectChanges(); expect(f.componentInstance.agenda()).toBeNull(); expect(f.componentInstance.error()).not.toBe(''); });
  it('evita peticiones simultáneas y cancela al salir', () => { const f = crear(); f.componentInstance.cargar(); const req=http.expectOne(RUTAS_JSON.eventos); f.destroy(); expect(req.cancelled).toBeTrue(); });
  it('permite abrir la ruta sin iniciar sesión', async () => { const h=await RouterTestingHarness.create(); const c=await h.navigateByUrl('/eventos',Eventos); http.expectOne(RUTAS_JSON.eventos).flush(agenda); h.detectChanges(); expect(c.agenda()?.eventos.length).toBe(1); });
  for (const datos of [
    { ...agenda, eventos: [{ ...evento, fecha: '2026-12-19T11:00:00' }] },
    { ...agenda, eventos: [{ ...evento, titulo: '  ' }] },
    { ...agenda, eventos: [{ ...evento, gratuito: 'sí' }] }
  ]) {
    it('rechaza campos de evento inválidos: ' + JSON.stringify(datos), () => {
      const f = crear();
      http.expectOne(RUTAS_JSON.eventos).flush(datos);
      f.detectChanges();
      expect(f.componentInstance.agenda()).toBeNull();
      expect(f.componentInstance.cargando()).toBeFalse();
      expect(f.nativeElement.querySelector('[role="alert"]')).not.toBeNull();
    });
  }
  it('retira la agenda anterior tras una recarga sin conexión', () => {
    const f = crear();
    http.expectOne(RUTAS_JSON.eventos).flush(agenda);
    f.componentInstance.cargar();
    http.expectOne(RUTAS_JSON.eventos).error(new ProgressEvent('error'));
    f.detectChanges();
    expect(f.nativeElement.querySelector('article')).toBeNull();
    expect(f.componentInstance.cargando()).toBeFalse();
    expect(f.nativeElement.querySelector('button').disabled).toBeFalse();
  });
});
