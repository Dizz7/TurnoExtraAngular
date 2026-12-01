/** Cotización observada del dólar; valor expresado en pesos chilenos por USD. */
export interface CotizacionDolar {
  /** Pesos chilenos por un dólar; número finito mayor que cero. */
  valor: number;
  /** Día del indicador en formato YYYY-MM-DD, independiente de la zona del visitante. */
  fecha: string;
}
