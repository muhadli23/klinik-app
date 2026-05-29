const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');
const axios = require('axios');

const app = express();
app.use(cors());
app.use(express.json());

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'password',
  database: process.env.DB_NAME || 'visit_db',
  waitForConnections: true,
  connectionLimit: 10,
};

const PATIENT_API = process.env.PATIENT_API_URL || 'http://192.168.56.114:30081';
const DOCTOR_API  = process.env.DOCTOR_API_URL  || 'http://192.168.56.115:30082';

let pool;
async function getPool() {
  if (!pool) pool = mysql.createPool(dbConfig);
  return pool;
}

// ===== VISIT CRUD =====
app.get('/visits', async (req, res) => {
  try {
    const db = await getPool();
    const [rows] = await db.query('SELECT * FROM visit ORDER BY Visit_Date DESC');
    res.json(rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/visits/count/today', async (req, res) => {
  try {
    const db = await getPool();
    const today = new Date().toISOString().split('T')[0];
    const [rows] = await db.query('SELECT COUNT(*) AS total FROM visit WHERE Visit_Date = ?', [today]);
    res.json({ total: rows[0].total, date: today });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/visits/:date/:patient/:dob', async (req, res) => {
  try {
    const db = await getPool();
    const [rows] = await db.query(
      'SELECT * FROM visit WHERE Visit_Date=? AND Patient_Name=? AND Date_of_Birth=?',
      [req.params.date, req.params.patient, req.params.dob]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Visit not found' });
    res.json(rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/visits', async (req, res) => {
  const { Visit_Date, Patient_Name, Date_of_Birth, Complaint, Diagnosis, Payment_Method, Total_Amount, Doctor_Name } = req.body;
  try {
    const db = await getPool();
    await db.query(
      'INSERT INTO visit VALUES (?,?,?,?,?,?,?,?)',
      [Visit_Date, Patient_Name, Date_of_Birth, Complaint, Diagnosis, Payment_Method, Total_Amount || 0, Doctor_Name]
    );
    res.status(201).json({ message: 'Visit created successfully' });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'Visit already exists for this patient on this date' });
    res.status(500).json({ error: err.message });
  }
});

app.put('/visits/:date/:patient/:dob', async (req, res) => {
  const { Complaint, Diagnosis, Payment_Method, Total_Amount, Doctor_Name } = req.body;
  try {
    const db = await getPool();
    await db.query(
      'UPDATE visit SET Complaint=?,Diagnosis=?,Payment_Method=?,Total_Amount=?,Doctor_Name=? WHERE Visit_Date=? AND Patient_Name=? AND Date_of_Birth=?',
      [Complaint, Diagnosis, Payment_Method, Total_Amount, Doctor_Name, req.params.date, req.params.patient, req.params.dob]
    );
    res.json({ message: 'Visit updated successfully' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.delete('/visits/:date/:patient/:dob', async (req, res) => {
  try {
    const db = await getPool();
    await db.query(
      'DELETE FROM visit WHERE Visit_Date=? AND Patient_Name=? AND Date_of_Birth=?',
      [req.params.date, req.params.patient, req.params.dob]
    );
    res.json({ message: 'Visit deleted successfully' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// ===== PRESCRIPTION CRUD =====
app.get('/prescriptions/:date/:patient/:dob', async (req, res) => {
  try {
    const db = await getPool();
    const [rows] = await db.query(
      'SELECT * FROM prescription_detail WHERE Visit_Date=? AND Patient_Name=? AND Date_of_Birth=?',
      [req.params.date, req.params.patient, req.params.dob]
    );
    res.json(rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/prescriptions', async (req, res) => {
  const { Visit_Date, Patient_Name, Date_of_Birth, Medicine_Name, Factory_Name_First, Factory_Name_Last, Quantity_Medicine, Medicine_Noted } = req.body;
  try {
    const db = await getPool();
    await db.query(
      'INSERT INTO prescription_detail VALUES (?,?,?,?,?,?,?,?)',
      [Visit_Date, Patient_Name, Date_of_Birth, Medicine_Name, Factory_Name_First, Factory_Name_Last, Quantity_Medicine, Medicine_Noted]
    );
    res.status(201).json({ message: 'Prescription added' });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'Prescription already exists' });
    res.status(500).json({ error: err.message });
  }
});

app.delete('/prescriptions/:date/:patient/:dob/:medicine/:first/:last', async (req, res) => {
  try {
    const db = await getPool();
    await db.query(
      'DELETE FROM prescription_detail WHERE Visit_Date=? AND Patient_Name=? AND Date_of_Birth=? AND Medicine_Name=? AND Factory_Name_First=? AND Factory_Name_Last=?',
      [req.params.date, req.params.patient, req.params.dob,
       decodeURIComponent(req.params.medicine), req.params.first, req.params.last]
    );
    res.json({ message: 'Prescription removed' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// ===== PROXY: Patients list from Patient API =====
app.get('/ref/patients', async (req, res) => {
  try {
    const response = await axios.get(`${PATIENT_API}/patients`);
    res.json(response.data);
  } catch (err) { res.status(502).json({ error: 'Cannot reach Patient API', detail: err.message }); }
});

// ===== PROXY: Doctors list from Doctor API =====
app.get('/ref/doctors', async (req, res) => {
  try {
    const response = await axios.get(`${DOCTOR_API}/doctors`);
    res.json(response.data);
  } catch (err) { res.status(502).json({ error: 'Cannot reach Doctor API', detail: err.message }); }
});

app.get('/health', (req, res) => res.json({ status: 'ok', service: 'visit-api' }));

const PORT = process.env.PORT || 3004;
app.listen(PORT, () => console.log(`Visit API running on port ${PORT}`));
