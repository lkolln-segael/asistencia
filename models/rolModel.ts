import { Permiso } from "./permisoModel";

export type Rol = {
  id: number;
  nombre: string;
  permisos: Permiso[]
}
