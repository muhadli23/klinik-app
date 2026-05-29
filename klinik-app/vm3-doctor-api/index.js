const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'password',
  database: process.env.DB_NAME || 'doctor_db',
  waitForConnections: true,
  connectionLimit: 10,
};

let pool;
async function getPool() {
  if (!pool) pool = mysql.createPool(dbConfig);
  return pool;
}

app.get('/doctors', async (req, res) => {
  try {
    const db = await getPool();
    const [rows] = await db.query('SELECT * FROM doctor ORDER BY Doctor_Name');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/doctors/count', async (req, res) => {
  try {
    const db = await getPool();
    const [rows] = await db.query('SELECT COUNT(*) AS total FROM doctor');
    res.json({ total: rows[0].total });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/doctors/:name', async (req, res) => {
  try {
    const db = await getPool();
    const [rows] = await db.query('SELECT * FROM doctor WHERE Doctor_Name = ?', [decodeURIComponent(req.params.name)]);
    if (rows.length === 0) return res.status(404).json({ error: 'Doctor not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/doctors', async (req, res) => {
  const { Doctor_Name, Specialization, Phone_Number_Doc } = req.body;
  try {
    const db = await getPool();
    await db.query('INSERT INTO doctor VALUES (?, ?, ?)', [Doctor_Name, Specialization, Phone_Number_Doc]);
    res.status(201).json({ message: 'Doctor created successfully' });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'Doctor already exists' });
    res.status(500).json({ error: err.message });
  }
});

app.put('/doctors/:name', async (req, res) => {
  const { Specialization, Phone_Number_Doc } = req.body;
  try {
    const db = await getPool();
    await db.query(
      'UPDATE doctor SET Specialization=?, Phone_Number_Doc=? WHERE Doctor_Name=?',
      [Specialization, Phone_Number_Doc, decodeURIComponent(req.params.name)]
    );
    res.json({ message: 'Doctor updated successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/doctors/:name', async (req, res) => {
  try {
    const db = await getPool();
    await db.query('DELETE FROM doctor WHERE Doctor_Name=?', [decodeURIComponent(req.params.name)]);
    res.json({ message: 'Doctor deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/health', (req, res) => res.json({ status: 'ok', service: 'doctor-api' }));

const PORT = process.env.PORT || 3002;
app.listen(PORT, () => console.log(`Doctor API running on port ${PORT}`));
