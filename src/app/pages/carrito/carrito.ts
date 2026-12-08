import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CarritoDemo } from '../../services/carrito-demo';
import { Catalogo } from '../../services/catalogo';
import { Auth } from '../../services/auth';
/** Vista del carrito temporal con cantidades, importes y acceso al pago simulado. */
@Component({selector:'app-carrito', imports:[RouterLink], templateUrl:'./carrito.html', styleUrl:'../../styles/cuenta.css'})
export class Carrito {
  /** Estado compartido del carrito temporal de la aplicación. */
  readonly carrito=inject(CarritoDemo);
  /** Servicio de cuentas y sesión local utilizado por esta vista. */
  readonly auth=inject(Auth);
  readonly catalogo = inject(Catalogo);
  readonly aviso = signal('');
  constructor() { void this.actualizar(); }
  /** Actualiza disponibilidad y precios antes de continuar al pago. */
  async actualizar(): Promise<void> {
    if (this.carrito.compraEnCurso()) return;
    this.aviso.set('');
    try {
      const juegos = await this.catalogo.cargar();
      if (this.carrito.reconciliar(juegos)) this.aviso.set('Actualizamos precios o cantidades y retiramos juegos no disponibles. Revisa el total antes de continuar.');
    } catch { /* Se muestra el error de conexión sin borrar las líneas guardadas. */ }
  }
  /**
   * Formatea un importe en pesos chilenos usando la configuración es-CL.
   * @param n Importe que se mostrará.
   * @returns Importe con prefijo de peso y separadores locales.
   */
  precio(n:number):string { return '$'+n.toLocaleString('es-CL'); }
}
