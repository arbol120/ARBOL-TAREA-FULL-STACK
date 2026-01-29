// Cargo la configuración de las variables de entorno
require('dotenv').config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const app = express();

// Configuración de middlewares para admitir peticiones externas y lectura de JSON
app.use(cors());
app.use(express.json()); 

// Establezco la conexión con la base de datos de MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log(" MongoDB conectado correctamente"))
  .catch(err => console.error(" Error de conexión a MongoDB:", err));

// MODELOS DE DATOS//

// Definición de la estructura para la colección de usuarios
const Usuario = mongoose.model("Usuario", {
  nombre: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true }
});

// Definición de la estructura para los mensajes recibidos
const Mensaje = mongoose.model("Mensaje", {
  servicio: { type: String, required: true },
  telefono: { type: String, required: true },
  mensaje: { type: String, required: true },
  fecha: { type: Date, default: Date.now }
});

// MIDDLEWARE DE AUTENTICACIÓN//

function verificarToken(req, res, next) {
  // Extraigo el token del encabezado Authorization
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(' ')[1] || authHeader;

  if (!token) return res.status(403).json({ message: "Token requerido" });

  try {
    // Verificación del token con la clave secreta del servidor
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.usuario = decoded;
    next();
  } catch (error) {
    res.status(401).json({ message: "Token inválido o expirado" });
  }
}

// RUTAS DE USUARIOS  //

app.post("/registro", async (req, res, next) => {
  try {
    const { nombre, email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: "Faltan datos" });

    // Se aplica hash a la contraseña antes de almacenarla por seguridad
    const hash = await bcrypt.hash(password, 10);
    const nuevoUsuario = new Usuario({ nombre, email, password: hash });
    
    await nuevoUsuario.save();
    res.status(201).json({ message: "Usuario registrado con éxito" });
  } catch (error) { next(error); }
});

app.post("/login", async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const usuario = await Usuario.findOne({ email });

    // Verifico existencia del usuario y validez de la contraseña
    if (!usuario) return res.status(400).json({ message: "El usuario no existe" });
    
    const valido = await bcrypt.compare(password, usuario.password);
    if (!valido) return res.status(400).json({ message: "Contraseña incorrecta" });

    // Generación del JWT con una validez de 2 horas
    const token = jwt.sign({ id: usuario._id }, process.env.JWT_SECRET, { expiresIn: "2h" });
    res.json({ token });
  } catch (error) { next(error); }
});

//GESTIÓN DE MENSAJES//

// Registro de un nuevo mensaje de contacto (Ruta protegida)
app.post("/contacto", verificarToken, async (req, res, next) => {
  try {
    const { servicio, telefono, mensaje } = req.body;
    
    // Validación de campos obligatorios
    if (!servicio || !telefono || !mensaje) {
        return res.status(400).json({ message: "Faltan campos obligatorios" });
    }

    const nuevoMensaje = new Mensaje({ servicio, telefono, mensaje });
    await nuevoMensaje.save();
    
    res.status(201).json({ 
        message: "¡Pedido guardado en MongoDB!",
        datos: nuevoMensaje 
    });
  } catch (error) {
    next(error);
  }
});

// Obtención del historial de mensajes
app.get("/mensajes", async (req, res, next) => {
  try {
    const mensajes = await Mensaje.find();
    res.json(mensajes);
  } catch (error) { next(error); }
});

// MANEJO DE ERRORES Y SERVIDOR //

// Captura de errores general para evitar caídas del servidor
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: "Error interno", mensaje: err.message });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`El Servidor listo en http://localhost:${PORT}`));