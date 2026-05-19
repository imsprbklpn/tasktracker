import { memo, useCallback } from "react";

function cap(s) {
  if (!s) return "";
  return s.charAt(0).toUpperCase() + s.slice(1);
}

const TaskRow = memo(function TaskRow({ task, index, onDelete, onToggle, onEdit }) {
  const priorityClass = `priority ${task.category?.toLowerCase() || "medium"}`;

  const isOverdue =
  task.date &&
  !task.done &&
  new Date(task.date) < new Date();

  const handleToggle = useCallback(() => onToggle(task.id), [onToggle, task.id]);
  const handleEdit   = useCallback(() => onEdit(task),     [onEdit, task]);
  const handleDelete = useCallback(() => onDelete(task.id), [onDelete, task.id]);

  return (
    <tr className={`taskRow 
  ${task.done ? "rowDone" : ""} 
  ${isOverdue ? "rowOverdue" : ""}`}>
      <td className="colSmall">{index + 1}</td>

      <td>
        <div className="taskCell">
          <input
            type="checkbox"
            checked={task.done}
            onChange={handleToggle}
          />
          <div>
            <div className="taskName">{task.title}</div>
            {task.description && (
              <div className="taskDesc">{task.description}</div>
            )}
            {task.tags && task.tags.length > 0 && (
              <div className="taskTagsList">
                {task.tags.map((tag) => (
                  <span key={tag} className="taskTag">{tag}</span>
                ))}
              </div>
            )}
          </div>
        </div>
      </td>

      <td>
        <span className={priorityClass}>{cap(task.category)}</span>
      </td>

      <td>{task.date || "-"}</td>

      <td>
        <span className={`status ${task.done ? "done" : "active"}`}>
          {task.done ? "Done" : "Active"}
        </span>
      </td>

      <td>
        <div className="actions">
          <button className="btn" onClick={handleEdit}>Edit</button>
          <button className="btn danger" onClick={handleDelete}>Delete</button>
        </div>
      </td>

      <td>
        <div className="progressBar">
          <div
            className="progressFill"
            style={{ width: task.done ? "100%" : "35%" }}
          />
        </div>
      </td>
    </tr>
  );
});



export default TaskRow;
