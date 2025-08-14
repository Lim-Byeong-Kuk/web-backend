// server.js (CommonJS)
const express = require("express");
const cors = require("cors");
const axios = require("axios");
require("dotenv").config();
const Database = require("better-sqlite3");
const path = require("path");
const fs = require("fs");
const { randomUUID } = require("crypto");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: ["http://localhost:3000"], credentials: true }));
app.use(express.json());

// ------------ SQLite 초기화 ------------
const DATA_DIR = path.join(__dirname, "data");
const DB_PATH = path.join(DATA_DIR, "app.db");
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

const db = new Database(DB_PATH);
db.pragma("journal_mode = WAL");
db.pragma("synchronous = NORMAL");

db.exec(`
CREATE TABLE IF NOT EXISTS items (
  id        TEXT PRIMARY KEY,
  title     TEXT NOT NULL,
  content   TEXT,
  imageUrl  TEXT,
  createdAt TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_items_createdAt ON items(createdAt);
`);

const uuid = () =>
  typeof randomUUID === "function"
    ? randomUUID()
    : Math.random().toString(36).slice(2);

// ------------ CRUD API ------------

// 목록
app.get("/api/items", (req, res) => {
  const rows = db
    .prepare(
      `
      SELECT id, title, content, imageUrl, createdAt
      FROM items
      ORDER BY datetime(createdAt) DESC
    `
    )
    .all();
  res.json(rows);
});

// 생성
app.post("/api/items", (req, res) => {
  const { title, content, imageUrl } = req.body || {};
  console.log(req.body);
  console.log("여기 들어와라", title, content, imageUrl);
  if (!title || !title.trim()) {
    return res.status(400).json({ message: "title is required" });
  }

  const now = new Date().toISOString();
  const id = uuid();

  db.prepare(
    `INSERT INTO items (id, title, content, imageUrl, createdAt)
     VALUES (@id, @title, @content, @imageUrl, @createdAt)`
  ).run({
    id,
    title: title.trim(),
    content: content || "",
    imageUrl: imageUrl || "",
    createdAt: now,
  });

  const row = db
    .prepare(
      `SELECT id, title, content, imageUrl, createdAt FROM items WHERE id = ?`
    )
    .get(id);

  res.status(201).json(row);
});

// 수정
app.put("/api/items/:id", (req, res) => {
  const { id } = req.params;
  const { title, content, imageUrl } = req.body || {};

  const current = db
    .prepare(
      `SELECT id, title, content, imageUrl, createdAt FROM items WHERE id = ?`
    )
    .get(id);
  if (!current) return res.status(404).json({ message: "not found" });

  db.prepare(
    `UPDATE items
     SET title = @title,
         content = @content,
         imageUrl = @imageUrl
     WHERE id = @id`
  ).run({
    id,
    title: title ?? current.title,
    content: content ?? current.content,
    imageUrl: imageUrl ?? current.imageUrl,
  });

  const row = db
    .prepare(
      `SELECT id, title, content, imageUrl, createdAt FROM items WHERE id = ?`
    )
    .get(id);

  res.json(row);
});

// 삭제
app.delete("/api/items/:id", (req, res) => {
  const { id } = req.params;
  const info = db.prepare(`DELETE FROM items WHERE id = ?`).run(id);
  if (info.changes === 0) return res.status(404).json({ message: "not found" });
  res.json({ ok: true });
});

// ------------ Pixabay 프록시 ------------
app.get("/api/images", async (req, res) => {
  try {
    const q = (req.query.q || "").toString().trim();
    if (!q) return res.json({ total: 0, hits: [] });

    const r = await axios.get("https://pixabay.com/api/", {
      params: {
        key: process.env.PIXABAY_KEY,
        q,
        image_type: "photo",
        per_page: 20,
        safesearch: true,
      },
    });

    const hits = (r.data?.hits || []).map((h) => ({
      id: h.id,
      previewURL: h.previewURL,
      webformatURL: h.webformatURL,
      tags: h.tags,
      user: h.user,
    }));

    res.json({ total: r.data?.totalHits ?? hits.length, hits });
  } catch (e) {
    console.error(e?.response?.data || e.message);
    res.status(500).json({ message: "pixabay error" });
  }
});

// ------------ 서버 시작 ------------
app.listen(PORT, () => {
  console.log(`서버실행중: http://localhost:${PORT}`);
});
