import { memo } from "react";
import TaskRow from "./TaskRow";

const TaskTable = memo(function TaskTable({ tasks, onDelete, onToggle, onEdit }) {
  if (tasks.length === 0) {
    return (
      <div className="empty">
        No tasks found for current filters.
        <div style={{ marginTop: 12 }}>
          <button
            className="btn primary"
            type="button"
            onClick={() => document.getElementById("taskFormTitle")?.focus()}
          >
            Add a task
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="tableWrap">
      <table className="taskTable">
        <thead>
          <tr>
            <th>#</th>
            <th>TASK</th>
            <th>PRIORITY</th>
            <th>DATE</th>
            <th>STATUS</th>
            <th>ACTIONS</th>
            <th>PROGRESS</th>
          </tr>
        </thead>
        <tbody>
          {tasks.map((t, idx) => (
            <TaskRow
              key={t.id}
              task={t}
              index={idx}
              onDelete={onDelete}
              onToggle={onToggle}
              onEdit={onEdit}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
});

export default TaskTable;