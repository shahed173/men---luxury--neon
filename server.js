const express = require("express");
const path = require("path");
const { Pool } = require("pg");

const app = express();
const PORT = process.env.PORT || 3000;

const DB_CONFIG = {
  host: "ep-silent-bread-bhx4d33j.c-10.eu-central-1.aws.neon.tech",
  port: 5432,
  database: "neondb",
  user: "neondb_owner",
  password: "npg_0dpvileK1wch",
  ssl: { rejectUnauthorized: false },
  connectionTimeoutMillis: 8000
};

const pool = new Pool(DB_CONFIG);

app.use(express.json());
app.use(express.static(__dirname));

app.get("/api/health", async (req, res) => {
  try {
    const result = await pool.query("SELECT NOW() AS now");
    res.json({
      ok: true,
      dbTime: result.rows[0].now,
      host: DB_CONFIG.host,
      db: DB_CONFIG.database
    });
  } catch (err) {
    res.status(500).json({
      ok: false,
      error: err.message || err.code || String(err),
      code: err.code || null,
      host: DB_CONFIG.host,
      user: DB_CONFIG.user
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
