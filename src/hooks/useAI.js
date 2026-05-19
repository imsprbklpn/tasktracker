import { useState, useCallback } from "react";

export function useAI(tasks) {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: "Hi! I can help you create, update, delete, complete, and review your tasks.",
    },
  ]);
  const [loading, setLoading] = useState(false);

  const send = useCallback(async (userText, { addTask, deleteTask, saveEdit, toggleDone }) => {
    setMessages(prev => [...prev, { role: "user", text: userText }]);
    setLoading(true);

    const system = `You are an AI assistant inside Task Manager. Answer briefly and clearly in English.
User tasks as JSON: ${JSON.stringify(tasks)}
Today: ${new Date().toLocaleDateString("en-US")}

Priority synonyms:
- "easy / simple / low / light" = Low
- "normal / medium / regular" = Medium
- "urgent / important / hard / high / critical" = High

You can execute ACTION commands. Each field must be on a new line.

1. Add a task:
ACTION:ADD
title: <title>
category: High|Medium|Low
date: YYYY-MM-DDThh:mm
description: <optional>
ENDACTION

2. Update a task:
ACTION:UPDATE
id: <id from JSON>
title: <new title>
category: High|Medium|Low
date: YYYY-MM-DDThh:mm
description: <text>
ENDACTION

3. Delete a task:
ACTION:DELETE
id: <id from JSON>
ENDACTION

4. Toggle task status:
ACTION:TOGGLE
id: <id from JSON>
ENDACTION

After an ACTION, add a short confirmation.
If the task is not found, answer without ACTION.
If the user asks for analysis, reminders, or planning advice, answer with text only.`;

    try {
      const history = messages
        .filter((_, i) => i > 0)
        .map(m => ({ role: m.role === "user" ? "user" : "assistant", content: m.text }));
      history.push({ role: "user", content: userText });

      const res = await fetch("http://localhost:3001/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ system, messages: history }),
      });

      const data = await res.json();
      const raw = data.text || "No response.";

      const getField = (block, key) => {
        const m = block.match(new RegExp(`${key}:\\s*(.+)`));
        return m ? m[1].trim() : "";
      };

      let parseWarning = "";

      const addMatch = raw.match(/ACTION:ADD\s*([\s\S]*?)ENDACTION/);
      if (addMatch) {
        const b = addMatch[1];
        const title = getField(b, "title");
        if (!title) {
          parseWarning = "I could not create the task because the response did not include a title.";
        } else {
          addTask({
            title,
            category: getField(b, "category") || "Medium",
            date: getField(b, "date") || "",
            description: getField(b, "description") || "",
            tags: [],
          });
        }
      }

      const updateMatch = raw.match(/ACTION:UPDATE\s*([\s\S]*?)ENDACTION/);
      if (updateMatch) {
        const b = updateMatch[1];
        const id = getField(b, "id");
        if (!id) {
          parseWarning = "I could not update the task because the response did not include an id.";
        } else {
          const existing = tasks.find(t => t.id === id);
          if (existing) {
            saveEdit({
              ...existing,
              title: getField(b, "title") || existing.title,
              category: getField(b, "category") || existing.category,
              date: getField(b, "date") || existing.date,
              description: getField(b, "description") || existing.description,
            });
          } else if (!parseWarning) {
            parseWarning = "I could not find the task to update.";
          }
        }
      }

      const deleteMatch = raw.match(/ACTION:DELETE\s*([\s\S]*?)ENDACTION/);
      if (deleteMatch) {
        const id = getField(deleteMatch[1], "id");
        if (id) deleteTask(id);
        else parseWarning = "I could not delete the task because the response did not include an id.";
      }

      const toggleMatch = raw.match(/ACTION:TOGGLE\s*([\s\S]*?)ENDACTION/);
      if (toggleMatch) {
        const id = getField(toggleMatch[1], "id");
        if (id) toggleDone(id);
        else parseWarning = "I could not change the task status because the response did not include an id.";
      }

      const display = raw
        .replace(/ACTION:(ADD|UPDATE|DELETE|TOGGLE)\s*[\s\S]*?ENDACTION/g, "")
        .trim();

      const finalText = parseWarning
        ? `${display || "Done."}\n\n${parseWarning}`
        : display || "Done.";
      setMessages(prev => [...prev, { role: "assistant", text: finalText }]);
    } catch (err) {
      console.error("AI error:", err);
      setMessages(prev => [...prev, { role: "assistant", text: "Error: " + err.message }]);
    } finally {
      setLoading(false);
    }
  }, [messages, tasks]);

  return { messages, loading, send };
}
