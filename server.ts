import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("family.db");

// Initialize database
db.exec(`
  CREATE TABLE IF NOT EXISTS gratitude (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    author TEXT NOT NULL,
    content TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
  
  CREATE TABLE IF NOT EXISTS memories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    image_url TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS challenges (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    task TEXT NOT NULL,
    completed BOOLEAN DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS family_mood (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    member TEXT NOT NULL,
    mood TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  -- Seed data
  INSERT INTO gratitude (author, content) SELECT '엄마', '오늘 아침 다 같이 웃으며 식사해서 행복해요.' WHERE NOT EXISTS (SELECT 1 FROM gratitude);
  INSERT INTO gratitude (author, content) SELECT '아빠', '지은이가 설거지를 도와줘서 고마워요.' WHERE NOT EXISTS (SELECT 1 FROM gratitude LIMIT 1 OFFSET 1);
  
  INSERT INTO challenges (task) SELECT '가족 중 한 명에게 따뜻한 포옹하기' WHERE NOT EXISTS (SELECT 1 FROM challenges);
  INSERT INTO challenges (task) SELECT '오늘 있었던 재미있는 일 하나 공유하기' WHERE NOT EXISTS (SELECT 1 FROM challenges LIMIT 1 OFFSET 1);

  INSERT INTO memories (title, image_url) SELECT '작년 여름 바다 여행', 'https://picsum.photos/seed/family1/800/1000' WHERE NOT EXISTS (SELECT 1 FROM memories);
`);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "128kb" }));

  // API Routes
  app.get("/api/gratitude", (req, res) => {
    const posts = db.prepare("SELECT * FROM gratitude ORDER BY created_at DESC LIMIT 50").all();
    res.json(posts);
  });

  app.post("/api/gratitude", (req, res) => {
    const { author, content } = req.body;
    if (!author || !content) return res.status(400).json({ error: "Missing fields" });
    const info = db.prepare("INSERT INTO gratitude (author, content) VALUES (?, ?)").run(author, content);
    res.json({ id: info.lastInsertRowid });
  });

  app.get("/api/memories", (req, res) => {
    const memories = db.prepare("SELECT * FROM memories ORDER BY created_at DESC").all();
    res.json(memories);
  });

  app.post("/api/memories", (req, res) => {
    const { title, image_url } = req.body;
    const info = db.prepare("INSERT INTO memories (title, image_url) VALUES (?, ?)").run(title, image_url);
    res.json({ id: info.lastInsertRowid });
  });

  app.get("/api/challenges", (req, res) => {
    const challenges = db.prepare("SELECT * FROM challenges ORDER BY created_at DESC").all();
    res.json(challenges);
  });

  app.post("/api/challenges/toggle", (req, res) => {
    const { id, completed } = req.body;
    db.prepare("UPDATE challenges SET completed = ? WHERE id = ?").run(completed ? 1 : 0, id);
    res.json({ success: true });
  });

  app.post("/api/challenges", (req, res) => {
    const { task } = req.body;
    const info = db.prepare("INSERT INTO challenges (task) VALUES (?)").run(task);
    res.json({ id: info.lastInsertRowid });
  });

  app.delete("/api/gratitude/:id", (req, res) => {
    db.prepare("DELETE FROM gratitude WHERE id = ?").run(req.params.id);
    res.json({ success: true });
  });

  app.delete("/api/challenges/:id", (req, res) => {
    db.prepare("DELETE FROM challenges WHERE id = ?").run(req.params.id);
    res.json({ success: true });
  });

  app.delete("/api/memories/:id", (req, res) => {
    db.prepare("DELETE FROM memories WHERE id = ?").run(req.params.id);
    res.json({ success: true });
  });

  app.get("/api/moods", (req, res) => {
    const moods = db.prepare("SELECT * FROM family_mood WHERE created_at > date('now', '-1 day') ORDER BY created_at DESC").all();
    res.json(moods);
  });

  app.post("/api/moods", (req, res) => {
    const { member, mood } = req.body;
    db.prepare("INSERT INTO family_mood (member, mood) VALUES (?, ?)").run(member, mood);
    res.json({ success: true });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "127.0.0.1", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
