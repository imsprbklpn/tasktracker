import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

dotenv.config();

const app = express();
app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json());

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_DIR = join(__dirname, "data");
const TASKS_FILE = join(DATA_DIR, "tasks.json");
const API_KEY = process.env.OPENROUTER_API_KEY;

async function ensureTasksFile() {
  await mkdir(DATA_DIR, { recursive: true });
  try {
    await readFile(TASKS_FILE, "utf-8");
  } catch {
    await writeFile(TASKS_FILE, "[]", "utf-8");
  }
}

async function readTasks() {
  await ensureTasksFile();
  const raw = await readFile(TASKS_FILE, "utf-8");
  const tasks = JSON.parse(raw || "[]");
  return Array.isArray(tasks) ? tasks : [];
}

async function writeTasks(tasks) {
  await ensureTasksFile();
  await writeFile(TASKS_FILE, JSON.stringify(tasks, null, 2), "utf-8");
}

function validateTaskPayload(payload) {
  if (!payload || typeof payload !== "object") {
    return "Task payload is required";
  }
  if (!payload.title || !payload.title.trim()) {
    return "Task title is required";
  }
  return null;
}

app.get("/api/tasks", async (_req, res) => {
  try {
    const tasks = await readTasks();
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/tasks", async (req, res) => {
  try {
    const error = validateTaskPayload(req.body);
    if (error) return res.status(400).json({ error });

    const tasks = await readTasks();
    const task = {
      id: req.body.id || crypto.randomUUID(),
      title: req.body.title.trim(),
      date: req.body.date || "",
      category: req.body.category || "Medium",
      description: req.body.description || "",
      tags: Array.isArray(req.body.tags) ? req.body.tags : [],
      done: Boolean(req.body.done),
      reminded: Boolean(req.body.reminded),
      createdAt: req.body.createdAt || Date.now(),
    };

    await writeTasks([task, ...tasks.filter((t) => t.id !== task.id)]);
    res.status(201).json(task);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put("/api/tasks/:id", async (req, res) => {
  try {
    const tasks = await readTasks();
    const index = tasks.findIndex((task) => task.id === req.params.id);
    if (index === -1) return res.status(404).json({ error: "Task not found" });

    const error = validateTaskPayload(req.body);
    if (error) return res.status(400).json({ error });

    const updated = {
      ...tasks[index],
      ...req.body,
      id: req.params.id,
      title: req.body.title.trim(),
      tags: Array.isArray(req.body.tags) ? req.body.tags : [],
    };

    tasks[index] = updated;
    await writeTasks(tasks);
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.patch("/api/tasks/:id", async (req, res) => {
  try {
    const tasks = await readTasks();
    const index = tasks.findIndex((task) => task.id === req.params.id);
    if (index === -1) return res.status(404).json({ error: "Task not found" });

    const updated = { ...tasks[index], ...req.body, id: req.params.id };
    tasks[index] = updated;
    await writeTasks(tasks);
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete("/api/tasks/:id", async (req, res) => {
  try {
    const tasks = await readTasks();
    const nextTasks = tasks.filter((task) => task.id !== req.params.id);
    if (nextTasks.length === tasks.length) {
      return res.status(404).json({ error: "Task not found" });
    }

    await writeTasks(nextTasks);
    res.json({ ok: true, id: req.params.id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/ai", async (req, res) => {
  try {
    if (!API_KEY) {
      return res.status(500).json({ error: "OPENROUTER_API_KEY is not configured" });
    }

    const { system, messages } = req.body;

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${API_KEY}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "http://localhost:5173",
        "X-OpenRouter-Title": "TaskTracker AI",
      },
      body: JSON.stringify({
        model: "openai/gpt-4o-mini",
        messages: [
          { role: "system", content: system },
          ...messages,
        ],
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error("OpenRouter error:", data);
      return res.status(500).json({ error: data.error?.message || "AI request failed" });
    }

    const text = data.choices?.[0]?.message?.content || "No response.";
    res.json({ text });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(3001, () => {
  console.log("API server running on http://localhost:3001");
});
