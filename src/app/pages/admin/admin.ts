import { Component, DestroyRef, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { PanelEstadisticas } from '../../components/panel-estadisticas/panel-estadisticas';
import { JuegosApi } from '../../services/juegos-api';
import { Auth } from '../../services/auth';
import { Juego } from '../../models/juego';
import { CategoriaId } from '../../models/categoria';
import { CATEGORIAS } from '../../data/categorias';
import { JUEGOS } from '../../data/juegos';

/** Mantenedor REST de juegos, disponible para administradores mediante los guards de ruta. */
@Component({
  selector: 'app-admin',
  imports: [ReactiveFormsModule, PanelEstadisticas],
  templateUrl: './admin.html',
  styleUrls: ['../../styles/cuenta.css', './admin.css'],
})
export class Admin {
  /** Servicio de operaciones REST del catálogo. */
  private readonly api = inject(JuegosApi);
  /** Sesión y rol usados para autorizar acciones de la interfaz. */
  private readonly auth = inject(Auth);
  /** Ciclo de vida para liberar suscripciones. */
  private readonly destroyRef = inject(DestroyRef);
  /** Constructor de controles no nulos. */
  private readonly fb = inject(FormBuilder).nonNullable;
  /** Registros recibidos del backend; no se mezclan con el inventario temporal del cliente. */
  readonly juegos = signal<Juego[]>([]);
  /** Indica una consulta pendiente del listado. */
  readonly cargando = signal(false);
  /** Bloquea edición y envíos mientras una escritura está pendiente. */
  readonly guardando = signal(false);
  /** Permite guardar solo después de obtener un catálogo válido. */
  readonly cargado = signal(false);
  /** Mensaje recuperable de la última operación fallida. */
  readonly error = signal('');
  /** Confirmación de una escritura completada. */
  readonly mensaje = signal('');
  /** Identificador inmutable durante la edición; null indica creación. */
  readonly editando = signal<string | null>(null);
  /** Registro cuya eliminación requiere confirmación explícita en pantalla. */
  readonly pendiente = signal<Juego | null>(null);
  /** Confirmación visible antes de sobrescribir los datos de ejemplo. */
  readonly confirmarRestauracion = signal(false);
  /** Opciones de categoría reconocidas por el modelo. */
  readonly categorias = Object.entries(CATEGORIAS).map(([id, valor]) => ({ id, nombre: valor.nombre }));
  /** Portadas existentes; se seleccionan para evitar rutas inexistentes o externas. */
  readonly imagenes = [...new Set(JUEGOS.map(j => j.imagen))];
  /** Campos y ayudas del formulario, con identificadores accesibles. */
  readonly campos = [
    { clave: 'id', etiqueta: 'Identificador', tipo: 'text', ayuda: 'Letras minúsculas, números y guiones. No se modifica después de crear.' },
    { clave: 'nombre', etiqueta: 'Nombre', tipo: 'text', ayuda: 'Entre 1 y 100 caracteres.' },
    { clave: 'descripcion', etiqueta: 'Descripción', tipo: 'text', ayuda: 'Entre 1 y 1000 caracteres.' },
    { clave: 'precio', etiqueta: 'Precio CLP', tipo: 'number', ayuda: 'Entero entre 0 y 100000000.' },
    { clave: 'anterior', etiqueta: 'Precio anterior CLP', tipo: 'number', ayuda: 'Usa 0 si no hay precio anterior; entero hasta 100000000.' },
    { clave: 'stock', etiqueta: 'Stock', tipo: 'number', ayuda: 'Entero entre 0 y 9999.' },
  ] as const;
  /** Formulario completo con reglas equivalentes al modelo aceptado por el adaptador. */
  readonly formulario = this.fb.group({
    id: ['', [Validators.required, Validators.pattern(/^[a-z0-9]+(?:-[a-z0-9]+)*$/), Validators.maxLength(80)]],
    nombre: ['', [Validators.required, Validators.pattern(/\S/), Validators.maxLength(100)]],
    descripcion: ['', [Validators.required, Validators.pattern(/\S/), Validators.maxLength(1000)]],
    categoria: ['estrategia' as CategoriaId, [Validators.required, Validators.pattern(/^(estrategia|familiares|creatividad|fiesta)$/)]],
    precio: [0, [Validators.required, Validators.min(0), Validators.max(100000000), Validators.pattern(/^\d+$/)]],
    anterior: [0, [Validators.required, Validators.min(0), Validators.max(100000000), Validators.pattern(/^\d+$/)]],
    stock: [0, [Validators.required, Validators.min(0), Validators.max(9999), Validators.pattern(/^\d+$/)]],
    imagen: [this.imagenes[0], [Validators.required, control => this.imagenes.includes(control.value) ? null : { imagen: true }]],
  });

  /** Inicia la consulta y retira mensajes anteriores cuando se edita el formulario. */
  constructor() {
    this.formulario.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => { this.error.set(''); this.mensaje.set(''); });
    this.cargar();
  }

  /** Consulta la API y permite reintentar sin reemplazarla por datos estáticos. */
  cargar(): void {
    if (this.cargando() || this.guardando() || !this.permitido()) return;
    this.cargando.set(true); this.cargado.set(false); this.error.set(''); this.juegos.set([]);
    this.api.listar().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: juegos => { this.juegos.set(juegos); this.cargado.set(true); this.cargando.set(false); },
      error: () => { this.error.set('No pudimos cargar los juegos. Revisa que la API esté iniciada y reintenta.'); this.cargando.set(false); },
    });
  }

  /** Restablece la edición para comenzar un registro nuevo. */
  nuevo(): void {
    if (this.guardando()) return;
    this.editando.set(null); this.pendiente.set(null);
    this.formulario.reset({ id:'', nombre:'', descripcion:'', categoria:'estrategia', precio:0, anterior:0, stock:0, imagen:this.imagenes[0] });
    this.formulario.controls.id.enable({emitEvent:false});
  }

  /** Copia un registro al formulario sin permitir cambiar su ID. */
  editar(juego: Juego): void {
    if (this.guardando() || !this.permitido()) return;
    this.pendiente.set(null); this.editando.set(juego.id);
    this.formulario.reset(juego); this.formulario.controls.id.disable({emitEvent:false});
  }

  /** Valida y realiza POST o PUT; modifica el listado solo tras respuesta exitosa. */
  guardar(): void {
    if (this.guardando() || this.cargando() || !this.cargado() || !this.permitido()) return;
    this.formulario.markAllAsTouched(); this.mensaje.set(''); this.error.set('');
    if (this.formulario.invalid) { this.error.set('Revisa los campos marcados antes de guardar.'); return; }
    const datos = this.formulario.getRawValue();
    const id = this.editando();
    if (!id && this.juegos().some(j => j.id === datos.id)) { this.error.set('Ya existe un juego con ese identificador.'); return; }
    const juego = { ...datos, precio: Number(datos.precio), anterior: Number(datos.anterior), stock: Number(datos.stock), nombre:datos.nombre.trim(), descripcion:datos.descripcion.trim() };
    const {id: omitido, ...editables} = juego;
    this.guardando.set(true);
    const solicitud = id ? this.api.actualizar(id, editables) : this.api.crear(juego);
    solicitud.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: recibido => {
        this.juegos.update(js => id ? js.map(j => j.id === id ? recibido : j) : [...js, recibido]);
        this.guardando.set(false); this.nuevo(); this.mensaje.set(id ? 'Juego actualizado en la API.' : 'Juego creado en la API.');
      },
      error: () => { this.guardando.set(false); this.error.set('No pudimos guardar. Conservamos el formulario; recarga el listado antes de reintentar si hubo un corte de conexión.'); },
    });
  }

  /** Solicita confirmación; no ejecuta DELETE todavía. */
  solicitarEliminar(juego: Juego): void {
    if (this.guardando() || !this.permitido()) return;
    this.error.set(''); this.mensaje.set(''); this.pendiente.set(juego);
  }

  /** Ejecuta la eliminación confirmada y conserva el registro si la API falla. */
  eliminar(): void {
    const juego = this.pendiente();
    if (!juego || this.guardando() || !this.permitido()) return;
    this.guardando.set(true); this.error.set('');
    this.api.eliminar(juego.id).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => {
        this.juegos.update(js => js.filter(j => j.id !== juego.id)); this.pendiente.set(null); this.guardando.set(false);
        if (this.editando() === juego.id) this.nuevo();
        this.mensaje.set('Juego eliminado de la API.');
      },
      error: () => { this.guardando.set(false); this.error.set('No pudimos eliminar el juego. Recarga el listado para comprobar su estado.'); },
    });
  }

  /** Abre la confirmación sin escribir en la API. */
  solicitarRestauracion(): void {
    if (this.guardando() || this.cargando() || !this.permitido()) return;
    this.pendiente.set(null); this.error.set(''); this.mensaje.set('');
    this.confirmarRestauracion.set(true);
  }

  /** Recupera ejemplos eliminados y reinicia sus campos; conserva juegos personalizados.
   * Un fallo o salir de la vista puede dejar cambios parciales porque JSON Server
   * no ofrece transacciones. El usuario debe recargar y revisar antes de reintentar.
   */
  restaurarEjemplos(): void {
    if (!this.confirmarRestauracion() || this.guardando() || this.cargando() || !this.permitido()) return;
    this.guardando.set(true); this.error.set(''); this.mensaje.set('');
    this.api.restaurarEjemplos().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: juegos => {
        this.juegos.set(juegos); this.cargado.set(true); this.guardando.set(false);
        this.confirmarRestauracion.set(false); this.nuevo();
        this.mensaje.set('Los 12 juegos de ejemplo fueron restaurados. Los juegos personalizados se conservaron.');
      },
      error: () => {
        this.guardando.set(false); this.cargado.set(false); this.confirmarRestauracion.set(false);
        this.error.set('No se completó la restauración. Puede haber cambios parciales. Recarga el listado y revisa los datos antes de reintentar.');
      },
    });
  }

  /** Comprobación educativa del rol; JSON Server no proporciona autorización de producción. */
  private permitido(): boolean {
    if (this.auth.esAdmin()) return true;
    this.error.set('Solo el administrador puede gestionar juegos.'); return false;
  }
}
