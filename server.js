const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const mysql = require('mysql2');
const bcrypt = require('bcrypt');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(bodyParser.json());

const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'db_api'
});

db.connect(err => {
  if (err) {
    console.error('Database connection failed:', err);
    return;
  }
  console.log('✅ Connected to MySQL');
});

app.post('/register', async (req, res) => {
  const { user_name, user_email, user_password } = req.body;

  if (!user_name || !user_email || !user_password) {
    return res.status(400).json({ message: 'Semua field wajib diisi!' });
  }

  try {
    // ✅ Cek apakah email sudah ada
    db.query('SELECT * FROM tb_user WHERE user_email = ?', [user_email], async (err, results) => {
      if (err) {
        console.error('Error check email:', err);
        return res.status(500).json({ error: 'Database error' });
      }

      if (results.length > 0) {
        return res.status(400).json({ message: 'Email sudah terdaftar!' });
      }

      // ✅ Hash password dulu biar aman
      const hashedPassword = await bcrypt.hash(user_password, 10);

      // ✅ Simpan ke database
      const sql = 'INSERT INTO tb_user (user_name, user_email, user_password) VALUES (?, ?, ?)';
      db.query(sql, [user_name, user_email, hashedPassword], (err, result) => {
        if (err) {
          console.error('Error insert user:', err);
          return res.status(500).json({ error: 'Gagal register user' });
        }

        res.json({
          message: 'Registrasi berhasil!',
          id: result.insertId,
          user_name,
          user_email
        });
      });
    });
  } catch (error) {
    console.error('Error register:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

app.post('/login', (req, res) => {
  const { user_email, user_password } = req.body;

  if (!user_email || !user_password) {
    return res.status(400).json({ message: 'Email dan password wajib diisi!' });
  }

  const sql = 'SELECT * FROM tb_user WHERE user_email = ?';
  db.query(sql, [user_email], async (err, results) => {
    if (err) {
      console.error('Error login:', err);
      return res.status(500).json({ error: 'Database error' });
    }

    // cek apakah user ada
    if (results.length === 0) {
      return res.status(401).json({ message: 'Email tidak ditemukan!' });
    }

    const user = results[0];

    // cek password
    const isMatch = await bcrypt.compare(user_password, user.user_password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Password salah!' });
    }

    // sukses login
    res.json({
      message: 'Login berhasil!',
      user: {
        id: user.id,
        user_name: user.user_name,
        user_email: user.user_email,
      }
    });
  });
});

// GET semua data
app.get('/posts', (req, res) => {
  db.query('SELECT * FROM tb_api', (err, results) => {
    if (err) {
      console.error('Error select:', err);
      return res.status(500).json({ error: 'Database error' });
    }
    res.json(results);
  });
});

// POST tambah data
app.post('/posts', (req, res) => {
  const {id_user, id_post, judul, deskripsi } = req.body;
  const sql = 'INSERT INTO tb_api (id_user, id_post, judul, deskripsi) VALUES (?, ?, ?, ?)';
  db.query(sql, [id_user, id_post, judul, deskripsi], (err, result) => {
    if (err) {
      console.error('Error insert:', err);
      return res.status(500).json({ error: 'Insert failed' });
    }
    const newPost = {
      id: result.insertId,
      postId,
      judul,
      deskripsi
    };
    res.json(newPost);
  });
});

// edit
app.get('/posts/:id', (req, res) => {
  const { id } = req.params;
  const sql = 'SELECT * FROM tb_api WHERE id_user = ?';  // Ubah dari dataposts ke json
  db.query(sql, [id], (err, results) => {
    if (err) {
      console.error('Error select by id:', err);
      return res.status(500).json({ error: 'Database error' });
    }
    if (results.length === 0) {
      return res.status(404).json({ message: 'Data tidak ditemukan' });
    }
    res.json(results[0]);
  });
});

// edit
app.put('/posts/:id', (req, res) => {
  const { id } = req.params;
  const { id_post, judul, deskripsi } = req.body;
  const sql = 'UPDATE tb_api SET id_post = ?, judul = ?, deskripsi = ? WHERE id_user = ?';  // Perbaiki syntax SQL dan nama tabel
  db.query(sql, [id_post, judul, deskripsi, id], (err, result) => {
    if (err) {
      console.error('Error update:', err);
      return res.status(500).json({ error: 'Update failed' });
    }
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Data tidak ditemukan' });
    }
    res.json({ message: 'Data berhasil diupdate', id, judul, deskripsi });
  });
});

// hapus
app.delete('/posts/:id', (req, res) => {
  const { id } = req.params;
  db.query('DELETE FROM json WHERE id = ?', [id], (err, result) => {  // Ubah dari dataposts ke json
    if (err) {
      console.error('Error delete:', err);
      return res.status(500).json({ error: 'Delete failed' });
    }
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Data tidak ditemukan' });
    }
    res.json({ message: 'Data berhasil dihapus', id });
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});