const express = require("express");
const { Pool } = require("pg");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

pool.query(`
  CREATE TABLE IF NOT EXISTS tarefa (
    id SERIAL PRIMARY KEY,
    descricao TEXT NOT NULL,
    concluida BOOLEAN DEFAULT FALSE
  )
`);

app.get("/tarefas", async (req, res) => {
  const result = await pool.query("SELECT * FROM tarefa ORDER BY id");
  res.json(result.rows);
});

app.post("/tarefas", async (req, res) => {
  const { descricao, concluida } = req.body;
  const result = await pool.query(
    "INSERT INTO tarefa (descricao, concluida) VALUES ($1, $2) RETURNING *",
    [descricao, concluida ?? false],
  );
  res.status(201).json(result.rows[0]);
});

app.put("/tarefas/:id", async (req, res) => {
  const { id } = req.params;
  const { descricao, concluida } = req.body;
  const result = await pool.query(
    "UPDATE tarefa SET descricao = $1, concluida = $2 WHERE id = $3 RETURNING *",
    [descricao, concluida, id],
  );
  res.json(result.rows[0]);
});

app.delete("/tarefas/:id", async (req, res) => {
  const { id } = req.params;
  await pool.query("DELETE FROM tarefa WHERE id = $1", [id]);
  res.status(204).send();
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Servidor rodando na porta ${PORT}`));
