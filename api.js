
// Import Module
const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const jwt = require('jsonwebtoken'); 

const app = express();
app.use(cors());
app.use(express.json());

// SECRET KEY JWT
const SECRET_KEY = 'rahasia_super_aman!';

// Koneksi Database MySQL
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'db_api'
});

db.connect(err => {
  if (err) console.error('❌ Gagal konek ke database:', err);
  else console.log('✅ Terhubung ke MySQL');
});


// Middleware Verifikasi Token
function verifyToken(req, res, next) {
  const header = req.headers['authorization'];
  if (!header) return res.status(403).json({ success: false, message: 'Token hilang!' });

  const token = header.split(' ')[1];
  jwt.verify(token, SECRET_KEY, (err, decoded) => {
    if (err) return res.status(403).json({ success: false, message: 'Token tidak valid!' });
    req.user = decoded;
    next();
  });
}

// LOGIN USER
app.post('/login', (req, res) => {
  const { username, password } = req.body;

  if (!username || !password)
    return res.status(400).json({ success: false, message: 'Isi semua kolom!' });

  db.query(
    'SELECT * FROM user WHERE username = ? AND password = ?',
    [username, password],
    (err, result) => {
      if (err) return res.status(500).json({ success: false, message: err.message });
      if (result.length === 0)
        return res.json({ success: false, message: 'Username atau password salah!' });

      // Generate JWT Token
      const user = result[0];
      const token = jwt.sign({ id: user.id, username: user.username }, SECRET_KEY, { expiresIn: '2h' });

      res.json({
        success: true,
        message: 'Login berhasil!',
        token,
        user
      });
    }
  );
});

// 📦 AMBIL SEMUA DATA
app.get('/data', verifyToken, (req, res) => {
  db.query('SELECT * FROM data', (err, result) => {
    if (err) return res.status(500).json({ success: false, message: err.message });

    const data = result.map(row => ({
      ...row,
      gambar: row.gambar ? Buffer.from(row.gambar).toString('base64') : null
    }));

    res.json({ success: true, data });
  });
});


// AMBIL 1 DATA BERDASARKAN ID
app.get('/data/:id', verifyToken, (req, res) => {
  const { id } = req.params;
  db.query('SELECT * FROM data WHERE Post_id = ?', [id], (err, result) => {
    if (err) return res.status(500).json({ success: false, message: err.message });
    if (result.length === 0)
      return res.status(404).json({ success: false, message: 'Data tidak ditemukan' });

    const row = result[0];
    if (row.gambar) row.gambar = Buffer.from(row.gambar).toString('base64');

    res.json({ success: true, data: row });
  });
});

// 🟢 TAMBAH DATA BARU
app.post('/data', verifyToken, (req, res) => {
  const { Judul, Deskripsi, User_id, gambar } = req.body;

  if (!Judul || !Deskripsi)
    return res.status(400).json({ success: false, message: 'Judul & Deskripsi wajib diisi!' });

  const bufferGambar = gambar ? Buffer.from(gambar, 'base64') : null;

  db.query(
    'INSERT INTO data (Judul, Deskripsi, User_id, gambar) VALUES (?, ?, ?, ?)',
    [Judul, Deskripsi, User_id || req.user.id, bufferGambar],
    err => {
      if (err) return res.status(500).json({ success: false, message: err.message });
      res.json({ success: true, message: '✅ Data berhasil ditambahkan!' });
    }
  );
});


// 🟡 UBAH DATA BERDASARKAN ID
app.put('/data/:id', verifyToken, (req, res) => {
  const { id } = req.params;
  const { Judul, Deskripsi, User_id, gambar } = req.body;

  if (!Judul || !Deskripsi)
    return res.status(400).json({ success: false, message: 'Judul & Deskripsi wajib diisi!' });

  if (gambar) {
    const bufferGambar = Buffer.from(gambar, 'base64');
    const sql = 'UPDATE data SET Judul = ?, Deskripsi = ?, User_id = ?, gambar = ? WHERE Post_id = ?';
    db.query(sql, [Judul, Deskripsi, User_id || req.user.id, bufferGambar, id], err => {
      if (err) {
        console.error('❌ Error update (gambar baru):', err);
        return res.status(500).json({ success: false, message: 'Gagal update data' });
      }
      res.json({ success: true, message: '✅ Data & gambar berhasil diperbarui!' });
    });
  } else {
    const sql = 'UPDATE data SET Judul = ?, Deskripsi = ?, User_id = ? WHERE Post_id = ?';
    db.query(sql, [Judul, Deskripsi, User_id || req.user.id, id], err => {
      if (err) {
        console.error('❌ Error update (tanpa gambar):', err);
        return res.status(500).json({ success: false, message: 'Gagal update data' });
      }
      res.json({ success: true, message: '✅ Data berhasil diperbarui (gambar lama dipertahankan)' });
    });
  }
});


// 🔴 HAPUS DATA BERDASARKAN ID
app.delete('/data/:id', verifyToken, (req, res) => {
  const { id } = req.params;

  db.query('DELETE FROM data WHERE Post_id = ?', [id], err => {
    if (err) return res.status(500).json({ success: false, message: err.message });
    res.json({ success: true, message: '🗑️ Data berhasil dihapus!' });
  });
});

// ================================
// 🚀 JALANKAN SERVER
// ================================
app.listen(3000, () => console.log('🚀 Server aktif di http://localhost:3000'));
