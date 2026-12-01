/**
 * Rutas de los archivos preparados para Semana 7, relativas al base href de Angular.
 * No anteponer /: la publicación usa la subruta /TurnoExtraAngular/.
 * La agenda se consulta mediante URL absoluta a la fuente publicada en GitHub Pages.
 */
export const RUTAS_JSON = {
  estadisticas: 'assets/data/estadisticas.json',
  eventos: 'https://dizz7.github.io/TurnoExtraAngular/assets/data/eventos.json',
} as const;
