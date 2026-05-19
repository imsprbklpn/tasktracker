import { useTasks, useFilters } from "../context/TaskContext";
import StatsPanel from "../components/StatsPanel";
import TaskForm from "../components/TaskForm";
import TaskTable from "../components/TaskTable";
import Filters from "../components/Filters";
import EditModal from "../components/EditModal";

export default function TasksPage() {
  const {
    editingTask,
    closeEdit,
    saveEdit,
    deleteTask,
    toggleDone,
    openEdit,
    tasksLoading,
    tasksError,
    refetchTasks,
  } = useTasks();
  const { visibleTasks, filters, setFilters, categories, availableTags } = useFilters();

  const emojiParticles = [
    { emoji: "✅", left: "6%", dx: "-70px", dur: "10s", delay: "-2.5s", size: "22px", op: 0.18 },
    { emoji: "📌", left: "18%", dx: "80px", dur: "12s", delay: "-6s", size: "20px", op: 0.16 },
    { emoji: "✨", left: "32%", dx: "-60px", dur: "11s", delay: "-3s", size: "26px", op: 0.16 },
    { emoji: "⚡", left: "44%", dx: "70px", dur: "9s", delay: "-1.5s", size: "21px", op: 0.17 },
    { emoji: "⏰", left: "57%", dx: "-55px", dur: "13s", delay: "-7s", size: "23px", op: 0.15 },
    { emoji: "🎯", left: "66%", dx: "65px", dur: "10.5s", delay: "-4.5s", size: "24px", op: 0.16 },
    { emoji: "🗂️", left: "78%", dx: "-75px", dur: "12.5s", delay: "-8s", size: "19px", op: 0.14 },
    { emoji: "🌿", left: "88%", dx: "60px", dur: "11.5s", delay: "-5.5s", size: "22px", op: 0.14 },
    { emoji: "📎", left: "10%", dx: "55px", dur: "14s", delay: "-9s", size: "18px", op: 0.12 },
    { emoji: "🧠", left: "26%", dx: "-85px", dur: "13s", delay: "-6.5s", size: "24px", op: 0.14 },
    { emoji: "🎈", left: "40%", dx: "90px", dur: "12s", delay: "-2.2s", size: "20px", op: 0.13 },
    { emoji: "🎉", left: "52%", dx: "-60px", dur: "9.8s", delay: "-1s", size: "19px", op: 0.12 },
    { emoji: "📅", left: "72%", dx: "70px", dur: "15s", delay: "-10s", size: "21px", op: 0.12 },
    { emoji: "✅", left: "84%", dx: "-80px", dur: "10.2s", delay: "-3.3s", size: "23px", op: 0.13 },
  ];

  return (
    <div className="tasksPage">
      <div className="emojiBg" aria-hidden="true">
        {emojiParticles.map((p, i) => (
          <span
            key={i}
            className="emojiParticle"
            style={{
              "--x": p.left,
              "--dx": p.dx,
              "--dur": p.dur,
              "--delay": p.delay,
              "--op": p.op,
              "--size": p.size,
              fontSize: p.size,
            }}
          >
            {p.emoji}
          </span>
        ))}
      </div>
      <div className="panelGrid">
        <StatsPanel />
        <div className="card formCard">
          <h3 className="cardTitle">Add Task</h3>
          <TaskForm />
        </div>
      </div>

      <div className="card">
        <div className="cardTopRow">
          <h3 className="cardTitle">Tasks</h3>
          <Filters
            categories={categories}
            availableTags={availableTags}
            filters={filters}
            onChange={setFilters}
          />
        </div>

        {tasksLoading && (
          <div className="apiStatus apiLoading">Loading tasks from mock API...</div>
        )}

        {tasksError && (
          <div className="apiStatus apiError">
            <span>API sync issue: {tasksError}</span>
            <button type="button" className="btn" onClick={refetchTasks}>
              Retry
            </button>
          </div>
        )}

        <TaskTable
          tasks={visibleTasks}
          onDelete={deleteTask}
          onToggle={toggleDone}
          onEdit={openEdit}
        />
      </div>

      <EditModal
        key={editingTask?.id ?? "none"}
        task={editingTask}
        onClose={closeEdit}
        onSave={saveEdit}
      />
    </div>
  );
}
