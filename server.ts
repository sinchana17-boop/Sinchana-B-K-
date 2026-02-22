import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";

const db = new Database("narishield.db");

// Initialize database
db.exec(`
  CREATE TABLE IF NOT EXISTS profile (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    name TEXT DEFAULT 'User',
    phone TEXT DEFAULT ''
  );
  
  CREATE TABLE IF NOT EXISTS contacts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    relation TEXT,
    position INTEGER DEFAULT 0
  );

  INSERT OR IGNORE INTO profile (id, name) VALUES (1, 'User');
`);

// Migration: Add position column if it doesn't exist
try {
  db.prepare("SELECT position FROM contacts LIMIT 1").get();
} catch (e) {
  try {
    db.exec("ALTER TABLE contacts ADD COLUMN position INTEGER DEFAULT 0");
    console.log("Migration: Added position column to contacts table");
  } catch (err) {
    console.error("Migration failed", err);
  }
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.get("/api/profile", (req, res) => {
    try {
      const profile = db.prepare("SELECT * FROM profile WHERE id = 1").get();
      res.json(profile);
    } catch (e) {
      res.status(500).json({ error: "Failed to fetch profile" });
    }
  });

  app.post("/api/profile", (req, res) => {
    try {
      const { name, phone } = req.body;
      db.prepare("UPDATE profile SET name = ?, phone = ? WHERE id = 1").run(name, phone);
      res.json({ success: true });
    } catch (e) {
      res.status(500).json({ error: "Failed to update profile" });
    }
  });

  app.get("/api/contacts", (req, res) => {
    try {
      const contacts = db.prepare("SELECT * FROM contacts ORDER BY position ASC").all();
      res.json(contacts);
    } catch (e) {
      res.status(500).json({ error: "Failed to fetch contacts" });
    }
  });

  app.post("/api/contacts", (req, res) => {
    try {
      const { name, phone, relation } = req.body;
      const maxPos = db.prepare("SELECT MAX(position) as maxPos FROM contacts").get() as any;
      const position = (maxPos?.maxPos || 0) + 1;
      const result = db.prepare("INSERT INTO contacts (name, phone, relation, position) VALUES (?, ?, ?, ?)").run(name, phone, relation, position);
      res.json({ id: result.lastInsertRowid });
    } catch (e) {
      res.status(500).json({ error: "Failed to add contact" });
    }
  });

  app.put("/api/contacts/reorder", (req, res) => {
    try {
      const { ids } = req.body; // Array of IDs in the new order
      const update = db.prepare("UPDATE contacts SET position = ? WHERE id = ?");
      const transaction = db.transaction((ids) => {
        ids.forEach((id: number, index: number) => {
          update.run(index, id);
        });
      });
      transaction(ids);
      res.json({ success: true });
    } catch (e) {
      res.status(500).json({ error: "Failed to reorder contacts" });
    }
  });

  app.delete("/api/contacts/:id", (req, res) => {
    try {
      db.prepare("DELETE FROM contacts WHERE id = ?").run(req.params.id);
      res.json({ success: true });
    } catch (e) {
      res.status(500).json({ error: "Failed to delete contact" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(process.cwd(), "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(process.cwd(), "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
