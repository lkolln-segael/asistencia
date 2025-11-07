import express from "express"

import { DatabaseSync } from "node:sqlite"

import { router as loginRouter } from "./routes/authRoutes"

const db = new DatabaseSync("asistencia.db")

const app = express()
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

app.use("/auth", loginRouter)


app.set("view engine", "ejs")
app.use("/static", express.static("views/static"))

app.get("/login", (req, res) => {
  return res.render("login")
})

app.get("/", (req, res) => {
  return res.render("index", { title: "Hola" })
})

app.listen(3000, () => {
  console.log("Servidor escuchando en puerto 3000")
})
