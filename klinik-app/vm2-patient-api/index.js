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
  database: process.env.DB_NAME || 'patient_db',
  waitForConnections: true,
  connectionLimit: 10,
};

let pool;
async function getPool() {
  if (!pool) {
    pool = mysql.createPool(dbConfig);
  }
  return pool;
}

// GET all patients
app.get('/patients', async (req, res) => {
  try {
    const db = await getPool();
    const [rows] = await db.query('SELECT * FROM patient ORDER BY Patient_Name');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET total count
app.get('/patients/count', async (req, res) => {
  try {
    const db = await getPool();
    const [rows] = await db.query('SELECT COUNT(*) AS total FROM patient');
    res.json({ total: rows[0].total });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET single patient
app.get('/patients/:name/:dob', async (req, res) => {
  try {
    const db = await getPool();
    const [rows] = await db.query(
      'SELECT * FROM patient WHERE Patient_Name = ? AND Date_of_Birth = ?',
      [req.params.name, req.params.dob]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Patient not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST create patient
app.post('/patients', async (req, res) => {
  const { Patient_Name, Date_of_Birth, Gender, Street_Address, District, City, Province, Phone_Number_Pat } = req.body;
  try {
    const db = await getPool();
    await db.query(
      'INSERT INTO patient VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [Patient_Name, Date_of_Birth, Gender, Street_Address, District, City, Province, Phone_Number_Pat]
    );
    res.status(201).json({ message: 'Patient created successfully' });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'Patient already exists' });
    res.status(500).json({ error: err.message });
  }
});

// PUT update patient
app.put('/patients/:name/:dob', async (req, res) => {
  const { Gender, Street_Address, District, City, Province, Phone_Number_Pat } = req.body;
  try {
    const db = await getPool();
    await db.query(
      'UPDATE patient SET Gender=?, Street_Address=?, District=?, City=?, Province=?, Phone_Number_Pat=? WHERE Patient_Name=? AND Date_of_Birth=?',
      [Gender, Street_Address, District, City, Province, Phone_Number_Pat, req.params.name, req.params.dob]
    );
    res.json({ message: 'Patient updated successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE patient
app.delete('/patients/:name/:dob', async (req, res) => {
  try {
    const db = await getPool();
    await db.query(
      'DELETE FROM patient WHERE Patient_Name=? AND Date_of_Birth=?',
      [req.params.name, req.params.dob]
    );
    res.json({ message: 'Patient deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/health', (req, res) => res.json({ status: 'ok', service: 'patient-api' }));

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`Patient API running on port ${PORT}`));
