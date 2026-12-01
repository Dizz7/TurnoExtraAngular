/** Actividad ficticia relacionada con juegos de mesa; no permite reservas reales. */
export interface Evento {
  /** Identificador único y estable de la actividad. */
  id: string;
  /** Nombre visible del evento. */
  titulo: string;
  /** Descripción de la actividad de demostración. */
  descripcion: string;
  /** Inicio en ISO 8601 con desplazamiento horario explícito. */
  fecha: string;
  /** Lugar ficticio donde se presenta la actividad. */
  lugar: string;
  /** Categoría editorial que permite agrupar las actividades. */
  tipo: 'encuentro' | 'taller' | 'torneo';
  /** Ruta de imagen relativa a la base de la aplicación, no al servidor del JSON. */
  imagen: string;
  /** Indica si la actividad de demostración es gratuita. */
  gratuito: boolean;
}

/** Archivo propio de eventos publicado en GitHub Pages y consultado por la agenda. */
export interface AgendaEventos {
  /** Identifica el carácter ficticio de todos los eventos de esta agenda. */
  esDemostracion: true;
  /** Fecha de edición del archivo, en formato YYYY-MM-DD. */
  actualizado: string;
  /** Listado de actividades; un arreglo vacío representa una agenda sin eventos. */
  eventos: Evento[];
}
