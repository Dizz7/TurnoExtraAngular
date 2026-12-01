import type { CategoriaId } from './categoria';

/** Ventas ficticias de una categoría durante el período del panel. */
export interface VentaCategoria {
  /** Categoría existente en TurnoExtra. */
  categoria: CategoriaId;
  /** Unidades vendidas de demostración; entero no negativo. */
  unidades: number;
  /** Importe de demostración en pesos chilenos. */
  ingresos: number;
}

/** Resumen estático de demostración; no se calcula desde las cuentas ni compras locales. */
export interface Estadisticas {
  /** Identifica expresamente el carácter ficticio del conjunto de datos. */
  esDemostracion: true;
  /** Mes del resumen, en formato YYYY-MM. */
  periodo: string;
  /** Fecha de preparación de los datos, en formato YYYY-MM-DD. */
  actualizado: string;
  /** Moneda de los importes del resumen. */
  moneda: 'CLP';
  /** Número ficticio de pedidos completados durante el período. */
  pedidos: number;
  /** Número ficticio de clientes que compraron durante el período. */
  clientes: number;
  /** Desglose para calcular totales y presentar ventas por categoría. */
  ventasPorCategoria: VentaCategoria[];
}
