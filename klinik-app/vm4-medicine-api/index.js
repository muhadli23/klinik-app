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
  database: process.env.DB_NAME || 'medicine_db',
  waitForConnections: true,
  connectionLimit: 10,
};

let pool;
async function getPool() {
  if (!pool) pool = mysql.createPool(dbConfig);
  return pool;
}

// ===== FACTORY =====
app.get('/factories', async (req, res) => {
  try {
    const db = await getPool();
    const [rows] = await db.query('SELECT * FROM factory ORDER BY Factory_Name_First');
    res.json(rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/factories', async (req, res) => {
  const { Factory_Name_First, Factory_Name_Last, Factory_City, Factory_District, Factory_Province, Factory_Address, Fac_Phone_Number } = req.body;
  try {
    const db = await getPool();
    await db.query('INSERT INTO factory VALUES (?,?,?,?,?,?,?)',
      [Factory_Name_First, Factory_Name_Last, Factory_City, Factory_District, Factory_Province, Factory_Address, Fac_Phone_Number]);
    res.status(201).json({ message: 'Factory created' });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'Factory already exists' });
    res.status(500).json({ error: err.message });
  }
});

app.put('/factories/:first/:last', async (req, res) => {
  const { Factory_City, Factory_District, Factory_Province, Factory_Address, Fac_Phone_Number } = req.body;
  try {
    const db = await getPool();
    await db.query(
      'UPDATE factory SET Factory_City=?,Factory_District=?,Factory_Province=?,Factory_Address=?,Fac_Phone_Number=? WHERE Factory_Name_First=? AND Factory_Name_Last=?',
      [Factory_City, Factory_District, Factory_Province, Factory_Address, Fac_Phone_Number, req.params.first, req.params.last]
    );
    res.json({ message: 'Factory updated' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.delete('/factories/:first/:last', async (req, res) => {
  try {
    const db = await getPool();
    await db.query('DELETE FROM factory WHERE Factory_Name_First=? AND Factory_Name_Last=?', [req.params.first, req.params.last]);
    res.json({ message: 'Factory deleted' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// ===== MEDICINE =====
app.get('/medicines', async (req, res) => {
  try {
    const db = await getPool();
    const [rows] = await db.query('SELECT * FROM medicine ORDER BY Medicine_Name');
    res.json(rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/medicines/count', async (req, res) => {
  try {
    const db = await getPool();
    const [rows] = await db.query('SELECT COUNT(*) AS total FROM medicine');
    res.json({ total: rows[0].total });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/medicines', async (req, res) => {
  const { Medicine_Name, Medicine_Type } = req.body;
  try {
    const db = await getPool();
    await db.query('INSERT INTO medicine VALUES (?,?)', [Medicine_Name, Medicine_Type]);
    res.status(201).json({ message: 'Medicine created' });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'Medicine already exists' });
    res.status(500).json({ error: err.message });
  }
});

app.put('/medicines/:name', async (req, res) => {
  const { Medicine_Type } = req.body;
  try {
    const db = await getPool();
    await db.query('UPDATE medicine SET Medicine_Type=? WHERE Medicine_Name=?', [Medicine_Type, decodeURIComponent(req.params.name)]);
    res.json({ message: 'Medicine updated' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.delete('/medicines/:name', async (req, res) => {
  try {
    const db = await getPool();
    await db.query('DELETE FROM medicine WHERE Medicine_Name=?', [decodeURIComponent(req.params.name)]);
    res.json({ message: 'Medicine deleted' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// ===== DETAIL MEDICINE =====
app.get('/detail-medicines', async (req, res) => {
  try {
    const db = await getPool();
    const [rows] = await db.query(`
      SELECT dm.*, m.Medicine_Type,
             CONCAT(f.Factory_Name_First, ' ', f.Factory_Name_Last) AS Factory_Full_Name,
             f.Factory_City, f.Factory_Province
      FROM detail_medicine dm
      JOIN medicine m ON dm.Medicine_Name = m.Medicine_Name
      JOIN factory f ON dm.Factory_Name_First = f.Factory_Name_First AND dm.Factory_Name_Last = f.Factory_Name_Last
      ORDER BY dm.Medicine_Name
    `);
    res.json(rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/detail-medicines', async (req, res) => {
  const { Medicine_Name, Factory_Name_First, Factory_Name_Last, Medicine_Stock, Medicine_Price } = req.body;
  try {
    const db = await getPool();
    await db.query('INSERT INTO detail_medicine VALUES (?,?,?,?,?)',
      [Medicine_Name, Factory_Name_First, Factory_Name_Last, Medicine_Stock, Medicine_Price]);
    res.status(201).json({ message: 'Detail medicine created' });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'Detail already exists' });
    res.status(500).json({ error: err.message });
  }
});

app.put('/detail-medicines/:medicine/:first/:last', async (req, res) => {
  const { Medicine_Stock, Medicine_Price } = req.body;
  try {
    const db = await getPool();
    await db.query(
      'UPDATE detail_medicine SET Medicine_Stock=?,Medicine_Price=? WHERE Medicine_Name=? AND Factory_Name_First=? AND Factory_Name_Last=?',
      [Medicine_Stock, Medicine_Price, decodeURIComponent(req.params.medicine), req.params.first, req.params.last]
    );
    res.json({ message: 'Detail medicine updated' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.delete('/detail-medicines/:medicine/:first/:last', async (req, res) => {
  try {
    const db = await getPool();
    await db.query(
      'DELETE FROM detail_medicine WHERE Medicine_Name=? AND Factory_Name_First=? AND Factory_Name_Last=?',
      [decodeURIComponent(req.params.medicine), req.params.first, req.params.last]
    );
    res.json({ message: 'Detail medicine deleted' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/health', (req, res) => res.json({ status: 'ok', service: 'medicine-api' }));

const PORT = process.env.PORT || 3003;
app.listen(PORT, () => console.log(`Medicine API running on port ${PORT}`));
