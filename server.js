const express = require("express");
const path = require("path");
const { Pool } = require("pg");

const app = express();
const PORT = process.env.PORT || 3000;

const connectionString =
  "postgresql://neondb_owner:npg_0dpvileK1wch@ep-silent-bread-bhx4d33j.c-10.eu-central-1.aws.neon.tech/neondb?sslmode=require";

const pool = new Pool({
  connectionString,
  ssl: { rejectUnauthorized: false },
  connectionTimeoutMillis: 8000
});

app.use(express.json());
app.use(express.static(__dirname));

app.get("/api/health", async (req, res) => {
  try {
    const u = new URL(connectionString);
    const result = await pool.query("SELECT NOW() AS now");
    res.json({
      ok: true,
      dbTime: result.rows[0].now,
      host: u.hostname,
      db: u.pathname.replace("/", "")
    });
  } catch (err) {
    let host = "invalid_url";
    try { host = new URL(connectionString).hostname; } catch {}
    res.status(500).json({
      ok: false,
      error: err.message || err.code || String(err),
      host
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
