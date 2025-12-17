const express = require("express");
const mysql = require("mysql2");
const path = require("path");
const app = express();

const PORT = process.env.PORT || 3000;

// --- CONFIGURACIÓN DEL POOL ---
// En lugar de una sola conexión, creamos un pool.
// Si se cae la conexión, el pool crea una nueva automáticamente.
const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "secret",
  database: process.env.DB_NAME || "agenda_db",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// --- INICIALIZACIÓN ---
// Intentamos crear la tabla al inicio
function inicializarTabla() {
  const query = `
        CREATE TABLE IF NOT EXISTS contactos (
            id INT AUTO_INCREMENT PRIMARY KEY,
            nombre VARCHAR(255) NOT NULL,
            telefono VARCHAR(255) NOT NULL
        )
    `;

  // El pool maneja la conexión por nosotros
  pool.query(query, (err) => {
    if (err) {
      console.error(
        "⚠️ La base de datos aún no está lista, reintentando tabla en 5s..."
      );
      setTimeout(inicializarTabla, 5000);
    } else {
      console.log('✅ Tabla "contactos" verificada/creada exitosamente.');
    }
  });
}

// Arrancar intento de inicialización
inicializarTabla();

// --- RUTAS API (Usando pool.query) ---

app.get("/api/contactos", (req, res) => {
  pool.query("SELECT * FROM contactos", (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ data: results });
  });
});

app.post("/api/contactos", (req, res) => {
  const { nombre, telefono } = req.body;
  if (!nombre || !telefono)
    return res.status(400).json({ error: "Faltan datos" });

  const query = "INSERT INTO contactos (nombre, telefono) VALUES (?, ?)";
  pool.query(query, [nombre, telefono], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: "Guardado", id: result.insertId });
  });
});

app.delete("/api/contactos/:id", (req, res) => {
  pool.query(
    "DELETE FROM contactos WHERE id = ?",
    [req.params.id],
    (err, result) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: "Eliminado" });
    }
  );
});

app.listen(PORT, () => {
  console.log(`🚀 Servidor corriendo en puerto ${PORT}`);
});
