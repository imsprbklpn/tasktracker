import { createContext, useContext, useState } from "react";

/**
 * TaskCard — паттерн Compound Components
 * Карточка задачи состоит из TaskCard.Header, TaskCard.Body, TaskCard.Footer
 * Дочерние компоненты общаются через внутренний Context
 */

const TaskCardContext = createContext(null);

function useTaskCard() {
  const ctx = useContext(TaskCardContext);
  if (!ctx) throw new Error("Must be used inside TaskCard");
  return ctx;
}

// ── Главный компонент ─────────────────────────────────────────────
export default function TaskCard({ task, onDelete, onEdit, children }) {
  const [expanded, setExpanded] = useState(false);

  const value = {
    task,
    expanded,
    toggleExpanded: () => setExpanded((p) => !p),
    onDelete,
    onEdit,
  };

  return (
    <TaskCardContext.Provider value={value}>
      <div className={`taskCard ${task.done ? "taskCardDone" : ""}`}>
        {children}
      </div>
    </TaskCardContext.Provider>
  );
}

// ── Header ────────────────────────────────────────────────────────
TaskCard.Header = function TaskCardHeader() {
  const { task, toggleExpanded, expanded } = useTaskCard();

  return (
    <div className="taskCardHeader">
      <div className="taskCardMeta">
        <span className={`priority ${task.category?.toLowerCase() || "medium"}`}>
          {task.category}
        </span>
        {task.tags?.length > 0 && (
          <div className="taskTagsList">
            {task.tags.map((tag) => (
              <span key={tag} className="taskTag">{tag}</span>
            ))}
          </div>
        )}
      </div>
      <button className="btn taskCardExpandBtn" onClick={toggleExpanded}>
        {expanded ? "▲" : "▼"}
      </button>
    </div>
  );
};

// ── Body ──────────────────────────────────────────────────────────
TaskCard.Body = function TaskCardBody() {
  const { task, expanded } = useTaskCard();

  return (
    <div className="taskCardBody">
      <div className="taskCardTitle">{task.title}</div>
      {expanded && task.description && (
        <div className="taskCardDesc">{task.description}</div>
      )}
      {expanded && task.date && (
        <div className="taskCardDate">📅 {task.date}</div>
      )}
    </div>
  );
};

// ── Footer ────────────────────────────────────────────────────────
TaskCard.Footer = function TaskCardFooter() {
  const { task, onDelete, onEdit } = useTaskCard();

  return (
    <div className="taskCardFooter">
      <span className={`status ${task.done ? "done" : "active"}`}>
        {task.done ? "Done" : "Active"}
      </span>
      <div className="actions">
        <button className="btn" onClick={() => onEdit(task)}>Edit</button>
        <button className="btn danger" onClick={() => onDelete(task.id)}>Delete</button>
      </div>
    </div>
  );
};