const express = require("express");
const pool = require("./db");

const app = express();
app.use(express.json());

// estudiantes
app.post("/students", async (req, res) => {
  const { nombre, correo } = req.body;
  try {
    const [result] = await pool.query(
      "INSERT INTO students (nombre, correo) VALUES (?, ?)",
      [nombre, correo]
    );
    res.status(201).json({ id: result.insertId, nombre, correo });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

//curssos
app.post("/courses", async (req, res) => {
  const { titulo, descripcion } = req.body;
  try {
    const [result] = await pool.query(
      "INSERT INTO courses (titulo, descripcion) VALUES (?, ?)",
      [titulo, descripcion]
    );
    res.status(201).json({ id: result.insertId, titulo, descripcion });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// enrrollments
// Matricular estudiante en curso (puntaje = 100)
app.post("/enrollments", async (req, res) => {
  const { student_id, course_id } = req.body;
  try {
    const [result] = await pool.query(
      "INSERT INTO enrollments (student_id, course_id, estado, puntaje) VALUES (?, ?, 'Activo', 100)",
      [student_id, course_id]
    );
    res.status(201).json({ id: result.insertId, student_id, course_id, estado: "Activo", puntaje: 100 });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
  
});

// Cambiar estado de matrícula (ej: "Inactivo")
app.put("/enrollments/:id", async (req, res) => {
  const { id } = req.params;
  const { estado } = req.body;
  try {
    await pool.query(
      "UPDATE enrollments SET estado = ? WHERE id = ?",
      [estado, id]
    );
    res.json({ id, estado });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Listar cursos de un estudiante
app.get("/students/:id/enrollments", async (req, res) => {
  const { id } = req.params;
  try {
    const [rows] = await pool.query(
      `SELECT c.titulo, e.estado, e.puntaje, e.fecha_matricula
       FROM enrollments e
       JOIN courses c ON e.course_id = c.id
       WHERE e.student_id = ?`,
      [id]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// servidor con el puerto
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`API corriendo en puerto ${PORT}`);
});

module.exports = app;
// Listar todos los estudiantes
app.get("/students", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM students");
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Listar todos los cursos
app.get("/courses", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM courses");
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Listar todas las matrículas
app.get("/enrollments", async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT e.id, s.nombre AS estudiante, c.titulo AS curso, e.estado, e.puntaje, e.fecha_matricula
      FROM enrollments e
      JOIN students s ON e.student_id = s.id
      JOIN courses c ON e.course_id = c.id
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
