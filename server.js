const express = require('express');
const pool = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

async function initDb() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id    SERIAL PRIMARY KEY,
      name  VARCHAR(100) NOT NULL,
      email VARCHAR(255) NOT NULL UNIQUE,
      age   INTEGER NOT NULL
    )
  `);
}

function validateUser({ name, email, age }) {
  if (typeof name !== 'string' || name.trim() === '') return 'Name is required';
  if (typeof email !== 'string' || !email.includes('@')) return 'A valid email is required';
  if (!Number.isInteger(age) || age < 1) return 'Age must be a positive whole number';
  return null;
}

function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) ? id : null;
}

app.get('/', (req, res) => {
  res.json({
    message: 'User API is running',
    endpoints: 'GET, POST /users | GET, PUT, DELETE /users/:id',
  });
});

app.post('/users', async (req, res) => {
  const body = req.body || {};
  const error = validateUser(body);
  if (error) return res.status(400).json({ error });

  const result = await pool.query(
    'INSERT INTO users (name, email, age) VALUES ($1, $2, $3) RETURNING *',
    [body.name, body.email, body.age]
  );
  res.status(201).json(result.rows[0]);
});

app.get('/users', async (req, res) => {
  const result = await pool.query('SELECT * FROM users ORDER BY id');
  res.json(result.rows);
});

app.get('/users/:id', async (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) return res.status(404).json({ error: 'User not found' });

  const result = await pool.query('SELECT * FROM users WHERE id = $1', [id]);
  if (result.rows.length === 0) return res.status(404).json({ error: 'User not found' });
  res.json(result.rows[0]);
});

app.put('/users/:id', async (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) return res.status(404).json({ error: 'User not found' });

  const body = req.body || {};
  const error = validateUser(body);
  if (error) return res.status(400).json({ error });

  const result = await pool.query(
    'UPDATE users SET name = $1, email = $2, age = $3 WHERE id = $4 RETURNING *',
    [body.name, body.email, body.age, id]
  );
  if (result.rows.length === 0) return res.status(404).json({ error: 'User not found' });
  res.json(result.rows[0]);
});

app.delete('/users/:id', async (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) return res.status(404).json({ error: 'User not found' });

  const result = await pool.query('DELETE FROM users WHERE id = $1 RETURNING id', [id]);
  if (result.rows.length === 0) return res.status(404).json({ error: 'User not found' });
  res.json({ message: 'User deleted' });
});

app.use((err, req, res, next) => {
  if (err.code === '23505') {
    return res.status(409).json({ error: 'A user with this email already exists' });
  }
  console.error(err);
  res.status(500).json({ error: 'Something went wrong on the server' });
});

if (!process.env.DATABASE_URL) {
  console.error('DATABASE_URL is missing. Add it to your .env file.');
  process.exit(1);
}

initDb()
  .then(() => {
    app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error('Could not connect to the database:', err.message);
    process.exit(1);
  });
