import express, { Router } from "express";
import { login } from "../controllers/usuarioController";


export const router = Router()

router.post("/login", login)
