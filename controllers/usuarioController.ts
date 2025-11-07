import { Usuario } from "../models/usuarioModel";
import { Request, Response } from "express";
import { findUsuarioByNombreUsuario, verifyContraseña } from "../services/usuarioService";

export async function login(req: Request, res: Response) {
  const { nombreUsuario, contraseña } = req.body

  if (!nombreUsuario) {
    return res.status(400).send({ message: "Nombre de Usuario es requerido" })
  }
  let usuario: Usuario
  try {
    usuario = await findUsuarioByNombreUsuario(nombreUsuario)
  }
  catch (err) {
    return res.status(404).render("login", { error: "Usuario no encontrado" })
  }

  if (!verifyContraseña(usuario.contraseña, contraseña)) {
    return res.status(404).render("login", { error: "Contraseña incorrecta" })
  }
  return res.status(200).send({ message: "Inicio de sesion exitoso" })
}
