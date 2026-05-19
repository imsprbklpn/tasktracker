import { useState, useRef, useEffect } from "react";
import { useTasks } from "../context/TaskContext";
import { useAI } from "../hooks/useAI";

export default function AIAssistant() {
  const { tasks, addTask, deleteTask, saveEdit, toggleDone } = useTasks();
  const { messages, loading, send } = useAI(tasks);
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = () => {
    const text = input.trim();
    if (!text || loading) return;
    setInput("");
    send(text, { addTask, deleteTask, saveEdit, toggleDone });
  };

  return (
    <>
      {!open && (
        <button className="aiFab" onClick={() => setOpen(true)} title="AI assistant">
          AI
        </button>
      )}

      {open && (
        <div className="aiPanel">
          <div className="aiPanelHeader">
            <span>AI Assistant</span>
            <button onClick={() => setOpen(false)}>x</button>
          </div>

          <div className="aiMessages">
            {messages.map((m, i) => (
              <div key={i} className={`aiMsg ${m.role === "user" ? "aiMsgUser" : "aiMsgBot"}`}>
                {m.text}
              </div>
            ))}
            {loading && <div className="aiMsg aiMsgBot aiTyping">...</div>}
            <div ref={bottomRef} />
          </div>

          <div className="aiInput">
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape") setOpen(false);
                if (e.key === "Enter") handleSend();
              }}
              disabled={loading}
              placeholder="Ask about your tasks..."
            />
            <button onClick={handleSend} disabled={loading || !input.trim()}>Send</button>
          </div>
        </div>
      )}
    </>
  );
}
