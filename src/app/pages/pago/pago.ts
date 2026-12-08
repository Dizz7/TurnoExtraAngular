import { Component, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CarritoDemo } from '../../services/carrito-demo';
import { firstValueFrom } from 'rxjs';
import { JuegosApi } from '../../services/juegos-api';
import { Catalogo } from '../../services/catalogo';
import { Auth } from '../../services/auth';
/** Confirmación exclusivamente simulada; no solicita datos bancarios ni genera cobros. */
@Component({selector:'app-pago', imports:[ReactiveFormsModule, RouterLink], templateUrl:'./pago.html', styleUrl:'../../styles/cuenta.css'})
export class Pago {
  /** Estado compartido del carrito temporal de la aplicación. */
  readonly carrito=inject(CarritoDemo);
  /** Inventario compartido con disponibilidad actualizada durante la navegación. */
  private readonly catalogo=inject(Catalogo);
  /** Servicio de cuentas y sesión local utilizado por esta vista. */
  readonly auth=inject(Auth);
  /** Confirmación obligatoria de que el usuario entiende que la compra es simulada. */
  acepto=new FormControl(false,{nonNullable:true, validators:Validators.requiredTrue});
  /** Grupo reactivo que contiene la aceptación del pago de demostración. */
  formulario = new FormGroup({acepto:this.acepto});
  /** Mensaje de la última operación fallida; vacío cuando no hay error visible. */
  error='';
  /** Recibo temporal de una compra exitosa: folio, total en pesos y cantidad de unidades. */
  comprobante?: {folio:string; total:number; unidades:number};
  /**
   * Formatea un importe en pesos chilenos usando la configuración es-CL.
   * @param n Importe que se mostrará.
   * @returns Importe con prefijo de peso y separadores locales.
   */
  precio(n:number):string { return '$'+n.toLocaleString('es-CL'); }
  private readonly api = inject(JuegosApi);
  /** Bloqueo compartido en esta vista para impedir doble envío. */
  readonly procesando = this.carrito.compraEnCurso;
  /** Consulta precios actuales y persiste el stock antes de emitir el comprobante.
   * JSON Server no tiene transacciones: ante una escritura incierta bloquea nuevos pagos
   * durante la sesión y solicita revisión, sin compensaciones que puedan sobrescribir otros cambios.
   */
  async pagar(): Promise<void> {
    if(this.comprobante || this.procesando()) return;
    this.error=''; this.acepto.markAsTouched();
    if(this.carrito.revisionNecesaria()) { this.error='Una compra anterior quedó pendiente de revisión del inventario. No vuelvas a confirmar; solicita revisión al administrador.'; return; }
    if(!this.auth.usuario()) { this.error='Inicia sesión para comprar.'; return; }
    if(!this.carrito.lineas().length) { this.error='El carrito está vacío.'; return; }
    if(this.acepto.invalid) { this.error='Confirma que entiendes que el pago es simulado.'; return; }
    this.procesando.set(true);
    let escrituraIniciada = false;
    try {
      const juegos = await this.catalogo.cargar();
      if (this.carrito.reconciliar(juegos)) {
        this.acepto.setValue(false);
        this.error='El precio o la disponibilidad cambió. Actualizamos el carrito: revisa los productos y el total, y confirma nuevamente.';
        return;
      }
      if(!this.auth.usuario()) throw new Error('La sesión terminó. Vuelve a ingresar.');
      const lineas = this.carrito.lineas().map(l => ({juego:{...l.juego},cantidad:l.cantidad}));
      const comprobante={folio:'DEMO-'+crypto.randomUUID().slice(0,8).toUpperCase(), total:this.carrito.total(), unidades:this.carrito.cantidadCarrito()};
      for (const linea of lineas) {
        escrituraIniciada = true;
        await firstValueFrom(this.api.actualizarStock(linea.juego.id, linea.juego.stock-linea.cantidad));
      }
      this.comprobante=comprobante; this.carrito.vaciar();
    } catch(e) {
      if (escrituraIniciada) {
        this.carrito.revisionNecesaria.set(true);
        this.error='No se confirmó la compra. El stock puede haberse actualizado parcialmente. No reintentes el pago: el administrador debe revisar el inventario. No hubo cobro real.';
      } else this.error=e instanceof Error ? e.message : 'No pudimos verificar la compra. Revisa la conexión e inténtalo nuevamente.';
    } finally { this.procesando.set(false); }
  }
}
