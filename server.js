// ================== IMPORT ==================
const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');

// ================== APP ==================
const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// ================== KONEKSI MYSQL ==================
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'produksi_db'
});

db.connect((err)=>{
  if(err){
    console.log('Koneksi gagal:', err);
  } else {
    console.log('Koneksi MySQL berhasil');
  }
});

// ================== DATA USER ==================
let users = [
  {username: 'admin', password: '123', role: 'admin'},
  {username: 'operator', password: '123', role: 'operator'}
];

let currentUser = null;

// ================== LOGIN ==================
app.post('/login', (req,res)=>{
  const {username, password} = req.body;

  const user = users.find(u => 
    u.username === username && u.password === password
  );

  if(user){
    currentUser = user;
    res.json({
  status: 'success',
  user: user
});
  } else {
    res.status(401).json({status:'error'});
  }
});

// ================== AUTH CHECK ==================
app.get('/auth', (req,res)=>{
  if(currentUser){
    res.json(currentUser);
  } else {
    res.status(401).json({error:'Unauthorized'});
  }
});

// ================== LOGOUT ==================
app.get('/logout', (req,res)=>{
  currentUser = null;
  res.json({status:'logout'});
});

// ================== GET DATA PRODUKSI ==================
app.get('/produksi', (req,res)=>{
  const {tanggal} = req.query;

  let sql = 'SELECT * FROM produksi';

  if(tanggal){
    sql += ' WHERE tanggal = ?';
    db.query(sql, [tanggal], (err, result)=>{
      if(err) return res.status(500).json(err);
      res.json(result);
    });
  } else {
    db.query(sql, (err, result)=>{
      if(err) return res.status(500).json(err);
      res.json(result);
    });
  }
});

// ================== INSERT DATA ==================
app.post('/produksi', (req,res)=>{
  const {kebun, jumlah, shift, tanggal} = req.body;

  const sql = `
    INSERT INTO produksi (kebun, jumlah, shift, tanggal)
    VALUES (?, ?, ?, ?)
  `;

  db.query(sql, [kebun, jumlah, shift, tanggal], (err)=>{
    if(err) return res.status(500).json(err);
    res.json({status:'ok'});
  });
});

// ================== DELETE DATA ==================
app.delete('/produksi/:id', (req,res)=>{
  const id = req.params.id;

  db.query('DELETE FROM produksi WHERE id = ?', [id], (err)=>{
    if(err) return res.status(500).json(err);
    res.json({status:'deleted'});
  });
});

// ================== RUN SERVER ==================
app.listen(3000, ()=>{
  console.log('Server running di http://localhost:3000');
});