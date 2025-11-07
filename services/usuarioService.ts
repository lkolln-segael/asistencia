import { Usuario } from "../models/usuarioModel";
import { randomUUID } from "crypto"
import bcrypt from "bcrypt"
import { DatabaseSync } from "node:sqlite";
import { Rol } from "../models/rolModel";
import { Permiso } from "../models/permisoModel";


const db = new DatabaseSync("asistencia.db")

db.exec("PRAGMA foreign_keys = ON;")

db.exec("CREATE TABLE IF NOT EXISTS Rol(id INTEGER UNIQUE PRIMARY KEY, nombre TEXT UNIQUE);")
db.exec("CREATE INDEX IF NOT EXISTS NombreRolIndx ON Rol(nombre);")

db.exec("CREATE TABLE IF NOT EXISTS Permiso(id CHARACTER(36) UNIQUE PRIMARY KEY,nombre TEXT UNIQUE , idRol INTEGER, FOREIGN KEY(idRol) REFERENCES Rol(id) ON DELETE CASCADE);")
db.exec("CREATE INDEX IF NOT EXISTS NombrePermisoIndx ON Permiso(nombre);")

db.exec("CREATE TABLE IF NOT EXISTS Usuario(id CHARACTER(36) UNIQUE PRIMARY KEY, nombreUsuario TEXT UNIQUE, contraseña TEXT, idRol INTEGER);")
db.exec("CREATE UNIQUE INDEX IF NOT EXISTS NombreUsuarioIndx ON Usuario(nombreUsuario);")

type InsertarUsuario = Omit<Usuario, "rol" | "id"> & { idRol: number }
type InsertarRol = Omit<Rol, "id" | "permisos"> & { permisos: Omit<Permiso, "id">[] }

export async function insertarUsuario(usuario: InsertarUsuario) {
  try {
    const rows = db.prepare("SELECT nombreUsuario from Usuario where nombreUsuario = ?")
    rows.run(usuario.nombreUsuario)
    if (rows.get()) {
      return
    }
    const existeRol = db.prepare("SELECT id from Rol where id = ?")
    existeRol.run(usuario.idRol)
    if (!existeRol.get()) {
      return
    }
    const id = randomUUID()
    const insertUsuario = db.prepare("INSERT INTO Usuario(id,nombreUsuario,contraseña,idRol) VALUES (?,?,?,?);")
    insertUsuario.run(id, usuario.nombreUsuario, usuario.contraseña, usuario.idRol)
    return id
  }
  catch (err: unknown) {
    console.error(err)
  }
}

export async function insertarRol(rol: InsertarRol) {
  const existeRol = db.prepare("SELECT 1 from Rol where id = ?")
  existeRol.run(rol.nombre)
  if (!existeRol.get()) {
    return
  }
  const id = Object.keys(existeRol.get() || []).length
  const insertRol = db.prepare("INSERT INTO Rol(id,nombre) VALUES(?,?)")
  insertRol.run(id + 1, rol.nombre)


  rol.permisos.forEach(permiso => {
    const idPermiso = randomUUID()
    const stmt = db.prepare("INSERT INTO Permiso(id,nombre,idRol) VALUES (?,?,?)")
    stmt.run(idPermiso, permiso.nombre, id + 1)
  })
}

export async function findUsuarioByNombreUsuario(nombreUsusario: string): Promise<Usuario> {
  return new Promise((resolve, reject) => {
    const existeUsuario = db.prepare("SELECT * from Usuario where nombreUsuario = ?")
    let usuarioRaw = { ...existeUsuario.get(nombreUsusario) }
    if (Object.keys(usuarioRaw).length === 0) {
      reject()
    }
    const existeRol = db.prepare("SELECT * from Rol where id = ?")
    const rolRaw = { ...existeRol.get(usuarioRaw.idRol) }
    if (Object.keys(rolRaw).length === 0) {
      reject()
    }
    const existePermisos = db.prepare("SELECT * from Permiso where idRol = ?")
    const permisoRaw = existePermisos.all(rolRaw.id)

    const rol: Rol = {
      id: Number(rolRaw.id),
      nombre: rolRaw.nombre as string,
      permisos: permisoRaw.map(p => {
        return { id: p.id as number, nombre: p.nombre as string } as Permiso
      })
    }

    const usuario: Usuario = {
      nombreUsuario: usuarioRaw.nombreUsuario as string,
      contraseña: usuarioRaw.contraseña as string,
      rol: rol
    }
    resolve(usuario)
  })
}

export function verifyContraseña(contraseña: string, contraseñaInput: string): boolean {
  return bcrypt.compareSync(contraseñaInput, contraseña)
}

export async function deleteRol(idRol: number) {

}

export async function deletePermiso(idPermiso: number) {

}
