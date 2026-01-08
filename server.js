// Backend Node.js + Express + SQLite untuk Klinik Gigi
const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const app = express();
const db = new sqlite3.Database('appointments.db');

app.use(cors());
app.use(express.json());

// Buat tabel jika belum ada
// Kolom: id, name, phone, date, status, created
// Status: pending | accepted | rejected

db.run(`CREATE TABLE IF NOT EXISTS appointments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT,
  phone TEXT,
  date TEXT,
  status TEXT DEFAULT 'pending',
  created TIMESTAMP DEFAULT CURRENT_TIMESTAMP
)`);

// Endpoint: Tambah janji temu (POST)
app.post('/api/appointments', (req, res) => {
  const { name, phone, date } = req.body;
  if (!name || !phone) return res.status(400).json({ error: 'Nama dan telepon wajib diisi.' });
  db.run('INSERT INTO appointments (name, phone, date) VALUES (?, ?, ?)', [name, phone, date], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ id: this.lastID });
  });
});

// Endpoint: Ambil semua janji temu (GET)
app.get('/api/appointments', (req, res) => {
  db.all('SELECT * FROM appointments ORDER BY created DESC', [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// Endpoint: Update status janji temu (PATCH)
app.patch('/api/appointments/:id', (req, res) => {
  const { status } = req.body;
  const { id } = req.params;
  if (!['pending','accepted','rejected'].includes(status)) return res.status(400).json({ error: 'Status tidak valid.' });
  db.run('UPDATE appointments SET status = ? WHERE id = ?', [status, id], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ updated: this.changes });
  });
});

// Endpoint: Root (GET /)
app.get('/', (req, res) => {
  res.send('Backend Klinik Gigi is running!');
});

// Jalankan server
const PORT = 3000;
app.listen(PORT, () => console.log(`Backend running on http://localhost:${PORT}`));
