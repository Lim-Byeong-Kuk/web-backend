const express = require("express");
const cors = require("cors");
const axios = require("axios");
import dotenv from "dotenv";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";
dotenv.config();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();
const PORT = 5000;

app.use(cors({ origin: ["http://localhost:3000"], credentials: true }));
app.use(express.json());

//SQLite 초기화
const DATA_DIR = path.join(__dirname, "data");
const DB_PATH = path.join(DATA_DIR, "app.db");

//폴더 없으면 생성
import fs from "fs";
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

//DB 오픈
const db = new Database(DB_PATH);

//안전 성능
db.pragma("journal_mode = WAL");
db.pragma("synchronous = NORMAL");

// 테이블 생성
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

//Util (중복 방지하기 위해 고유한 키 발생)
const uuid = () =>
  global.crypto?.randomUUID.apply() || Math.random().toString(36).slice(2);

/** CRUD(Create Read Update Delete) API(Application Program Interface) **/
//목록
app.get("/api/items", (req, res) => {
  const rows = db
    .prepare(
      `SELECT id, title, content, imageUrl, createdAt From items ORDER BY datetime(createdAt) DESC`
    )
    .all()
    .res.json(rows);
});

//생성
app.post("/api/items", (req, res) => {
  const { title, content, imageUrl } = req.body || {};
  if (!title || !title.trim()) {
    return res.status(400).json({ message: "title is required" });
  }
  const now = new Date().toISOString();
  const id = uuid();
  db.prepare(
    `INSERT INTO items (id, title, content, imageUrl, createdAt) values (@id,@title,@content,@imageUrl,@createdAt)`
  ).run({
    id,
    title: title.trim(),
    content: content || "",
    imageUrl: imageUrl || "",
    createdAt: now,
  });

  const row = db
    .prepare(`SELECT title, content, imageUrl From items WHERE id=?`)
    .get(id);
  res.status(201).json(row);
});

//수정
app.post("/api/item/:id", (req, res) => {
  const { id } = req.params;
  const { title, content, imageUrl } = req.body || {};
  const found = db.prepare(`SELECT id From items where id=?`).get(id);
  if (!found) {
    return res.status(404).json({ message: "not found" });
  }
  //기존의 값을 유지하며 update
  const current = db
    .prepare(`SELECT title, content, imageUrl FROM items WHERE id=?`)
    .get(id);
  db.prepare(
    `UPDATE items
    SET title =@title
        content = @content
        imageUrl = @imageUrl
        where id = @id
    `
  ).run({
    id,
    title: title ?? current.title,
    content: content ?? current.content,
    imageUrl: imageUrl ?? current.imageUrl,
  });

  const row = db
    .prepare(
      `SELECT id, title, content, imageUrl, createdAt From items WHERE id=?`
    )
    .get(id);
  res.json(row);
});

//삭제
app.delete("/api/items/:id", (req, res) => {
  const { id } = req.params;
  const info = db.prepare(`DELETE FROM items WHERE id=?`).run(id);
  if (info.changes === 0) {
    return res.status.status(404).json({ message: `not found` });
  }
  res.json({ ok: true });
});

/** Pixabay Proxy **/
app.get("/api/images", async (req, res) => {
  try {
    const q = (req.query.q || "").toString().trim();
    if (!q) {
      return res.json({ total: 0, hits: [] });
    }
    const r = await axios.get("https://pixabay.com/api", {
      params: {
        key: process.env.PIXABAY_KEY,
        q,
        image_type: "photo",
        per_page: 20,
        safesearch: true,
      },
    });

    console.log(r);

    const hits = (r.data?.hits || []).map((h) => ({
      id: h.id,
      previewURL: h.previewURL,
      webformatURL: h.webformatURL,
      tags: h.tags,
      user: h.user,
    }));
    res.json({ total: r.data?.totalHits || hits.length, hits });
  } catch (e) {
    console.error(e?.response?.data || e.message);
    res.status(500).json({ message: "pixabay error" });
  }
});

//미들웨어
// app.use(cors());
// app.use(express.json());

// var list = [];
// app.post("/api/profile", (req, res) => {
//   const { body } = req;
//   console.log("들어오는가?", body);
//   list.push(body);
//   console.log(list);
// });

// app.get("/api/a", (req, res) => {
//   console.log("여기는 get 방식");
//   res.json(list);
// });

//서버 시작
app.listen(PORT, () => {
  console.log(`서버실행중: https://localhost:${PORT}`);
});
