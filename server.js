const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

let db; // Variable para la conexión

// 🛡️ LÓGICA DE ENTORNO: Solo conecta a MySQL si estamos en local
if (!process.env.RENDER) {
    db = mysql.createConnection({
        host: 'localhost',
        user: 'root',
        password: '4123', // Tu contraseña
        database: 'premium_homes'
    });

    db.connect((err) => {
        if (err) {
            console.error('❌ Error conectando a MySQL:', err);
            return;
        }
        console.log('✅ Conectado a la base de datos MySQL');
    });
} else {
    console.log('☁️ Corriendo en la nube (Render). Omitiendo conexión a MySQL local.');
}

// Función de sanitización
function limpiarTexto(texto) {
    if (typeof texto !== 'string') return texto;
    return texto.replace(/<[^>]*>?/gm, '').trim(); 
}

// ==========================================
// 🚀 RUTA DE PRUEBA PARA LA NUBE (RENDER)
// ==========================================
app.get('/api/propiedades-nube', (req, res) => {
    res.json([
        { 
            id: 1, 
            nombre: "Casa publicada en la Nube", 
            precio: 250000, 
            ubicacion: "Internet", 
            tipo: "Villa", 
            imagen: "images/propiedad1.jpeg", 
            descripcion: "Esta propiedad viene desde el servidor de Render." 
        }
    ]);
});

// ==========================================
// RUTAS DE PROPIEDADES (MySQL)
// ==========================================
app.get('/api/propiedades', (req, res) => {
    if (!db) return res.status(500).json({ error: "Base de datos no disponible en la nube" });
    
    db.query('SELECT * FROM propiedades', (err, results) => {
        if (err) return res.status(500).json({ error: "Error interno" });
        res.json(results);
    });
});

app.post('/api/propiedades', (req, res) => {
    if (!db) return res.status(500).json({ error: "Base de datos no disponible en la nube" });
    
    const { nombre, tipo, precio, ubicacion, habitaciones, banos, metros, estacionamiento, anio, imagen, descripcion, amenidades } = req.body;
    
    const nLimpio = limpiarTexto(nombre);
    const dLimpia = limpiarTexto(descripcion);
    const aLimpia = limpiarTexto(amenidades);

    const sql = `INSERT INTO propiedades 
        (nombre, tipo, precio, ubicacion, habitaciones, banos, metros, estacionamiento, anio, imagen, descripcion, amenidades) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
        
    const values = [
        nLimpio, tipo, Number(precio) || 0, ubicacion, 
        Number(habitaciones) || 0, Number(banos) || 0, Number(metros) || 0, 
        Number(estacionamiento) || 0, Number(anio) || 0, 
        imagen, dLimpia, aLimpia
    ];

    db.query(sql, values, (err, result) => {
        if (err) {
            console.error("🚨 Error al insertar propiedad:", err.message); 
            return res.status(500).json({ error: "Error al guardar en el servidor" });
        }
        res.json({ message: 'Propiedad guardada', id: result.insertId });
    });
});

app.delete('/api/propiedades/:id', (req, res) => {
    if (!db) return res.status(500).json({ error: "Base de datos no disponible en la nube" });
    
    db.query('DELETE FROM propiedades WHERE id = ?', [req.params.id], (err, result) => {
        if (err) return res.status(500).json({ error: "Error al eliminar" });
        res.json({ message: 'Propiedad eliminada' });
    });
});

// ==========================================
// RUTAS DE VISITAS
// ==========================================
app.post('/api/visitas', (req, res) => {
    if (!db) return res.status(500).json({ error: "Base de datos no disponible en la nube" });
    
    const { nombre, email, fecha, acompanantes } = req.body;
    
    const nLimpio = limpiarTexto(nombre);
    const eLimpio = limpiarTexto(email);
    const aLimpios = JSON.stringify(acompanantes); 

    const sql = `INSERT INTO visitas (nombre, email, fecha, acompanantes) VALUES (?, ?, ?, ?)`;
    const values = [nLimpio, eLimpio, fecha, aLimpios];

    db.query(sql, values, (err, result) => {
        if (err) {
            console.error("🚨 Error al agendar visita:", err.message); 
            return res.status(500).json({ error: "Error al agendar visita" });
        }
        res.json({ message: 'Visita agendada', id: result.insertId });
    });
});

// ==========================================
// RUTAS DE CONTACTO
// ==========================================
app.post('/api/contacto', (req, res) => {
    if (!db) return res.status(500).json({ error: "Base de datos no disponible en la nube" });
    
    const { nombre, email, mensaje } = req.body;
    
    const nLimpio = limpiarTexto(nombre);
    const eLimpio = limpiarTexto(email);
    const mLimpio = limpiarTexto(mensaje);

    const sql = `INSERT INTO mensajes_contacto (nombre, email, mensaje) VALUES (?, ?, ?)`;
    const values = [nLimpio, eLimpio, mLimpio];

    db.query(sql, values, (err, result) => {
        if (err) {
            console.error("🚨 Error al guardar contacto:", err.message); 
            return res.status(500).json({ error: "Error al enviar mensaje" });
        }
        res.json({ message: 'Mensaje enviado', id: result.insertId });
    });
});

// ==========================================
// CONFIGURACIÓN DEL PUERTO
// ==========================================
const PORT = process.env.PORT || 3001; 
app.listen(PORT, () => {
    console.log(`🚀 Servidor backend corriendo en el puerto ${PORT}`);
});
