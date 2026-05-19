import { useTasks } from "../context/TaskContext";

export default function UpcomingTasks() {
  const { tasks } = useTasks();

  const now = new Date();

  const upcoming = tasks
    .filter(t => !t.done && t.date)
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .slice(0, 5);

  const overdue = tasks.filter(t => {
    if (!t.date || t.done) return false;
    return new Date(t.date) < now;
  });

  const today = tasks.filter(t => {
    if (!t.date || t.done) return false;
    const d = new Date(t.date);
    return d.toDateString() === now.toDateString();
  });

  return (
    <div className="card upcomingCard">
      <h3 className="cardTitle">Upcoming</h3>

      <div className="miniBlock">
        <div>Today: <b>{today.length}</b></div>
        <div>Overdue: <b>{overdue.length}</b></div>
      </div>

      <div className="upcomingList">
        {upcoming.map(t => (
          <div key={t.id} className="upcomingItem">
            <div className="upTitle">{t.title}</div>
            <div className="upDate">
              {new Date(t.date).toLocaleString()}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}