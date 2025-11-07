import { Asistencia } from "./asistenciaModel"

export type Empleado = {
  id: number
  nombre: string
  apellido: string
  funcion: string
  fechaEntrada: Date
  fechaSalida: Date
  asistencias: Asistencia[]
  costoHora: number
}
