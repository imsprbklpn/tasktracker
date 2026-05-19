import { memo, useMemo } from "react";
import { useTasks } from "../context/TaskContext";

const StatsPanel = memo(function StatsPanel() {
  const { tasks } = useTasks();

  const stats = useMemo(() => {
    const total = tasks.length;
    const done = tasks.filter((t) => t.done).length;
    const active = total - done;

    const byPriority = {
      Low: tasks.filter((t) => t.category === "Low").length,
      Medium: tasks.filter((t) => t.category === "Medium").length,
      High: tasks.filter((t) => t.category === "High").length,
    };

    const percent = total === 0 ? 0 : Math.round((done / total) * 100);

    const now = new Date();

    const today = tasks.filter((t) => {
      if (!t.date || t.done) return false;
      const d = new Date(t.date);
      return d.toDateString() === now.toDateString();
    }).length;

    const overdue = tasks.filter((t) => {
      if (!t.date || t.done) return false;
      return new Date(t.date) < now;
    }).length;

    const upcoming = tasks
      .filter((t) => !t.done && t.date)
      .sort((a, b) => new Date(a.date) - new Date(b.date))
      .slice(0, 3);

    return { total, done, active, byPriority, percent, today, overdue, upcoming };
  }, [tasks]);

  const donutStyle = {
    background: `conic-gradient(var(--accent) ${stats.percent * 3.6}deg, rgba(181,101,140,0.18) 0deg)`,
  };

  return (
    <div className="card statsCard">
      <h3 className="cardTitle">Tasks Overview</h3>

      <div className="statsGrid">
        <div className="statsTable">
          <div className="statsRow">
            <div className="statsLabel">TOTAL TASKS</div>
            <div className="statsValue">{stats.total}</div>
          </div>
          <div className="statsRow">
            <div className="statsLabel">Low Priority</div>
            <div className="statsValue">{stats.byPriority.Low}</div>
          </div>
          <div className="statsRow">
            <div className="statsLabel">Medium Priority</div>
            <div className="statsValue">{stats.byPriority.Medium}</div>
          </div>
          <div className="statsRow">
            <div className="statsLabel">High Priority</div>
            <div className="statsValue">{stats.byPriority.High}</div>
          </div>
        </div>

        <div className="centerStats">
          <div className="centerTitle">Task Manager</div>
          <div className="centerMiniGrid">
            <div className="miniBox">
              <div className="miniLabel">IN PROGRESS</div>
              <div className="miniValue">{stats.active}</div>
            </div>
            <div className="miniBox">
              <div className="miniLabel">COMPLETED</div>
              <div className="miniValue">{stats.done}</div>
            </div>
          </div>
        </div>

        <div className="donutWrap">
          <div className="donut" style={donutStyle}>
            <div className="donutInner">
              <div className="donutPercent">{stats.percent}%</div>
              <div className="donutText">Completed</div>
            </div>
          </div>
          <div className="donutLegend">
            <div className="legendItem">
              <span className="legendDot accent" /> Completed
            </div>
            <div className="legendItem">
              <span className="legendDot muted" /> Remaining
            </div>
          </div>
        </div>
      </div>

      <div className="overviewBottom">
        <div className="overviewQuickStats">
          <div className="quickInfoCard">
            <span className="quickInfoLabel">Today</span>
            <span className="quickInfoValue">{stats.today}</span>
          </div>
          <div className="quickInfoCard">
            <span className="quickInfoLabel">Overdue</span>
            <span className="quickInfoValue">{stats.overdue}</span>
          </div>
        </div>

        <div className="overviewUpcoming">
          <div className="overviewUpcomingTitle">Next Tasks</div>

          {stats.upcoming.length === 0 ? (
            <div className="overviewEmpty">No upcoming tasks</div>
          ) : (
            <div className="overviewUpcomingList">
              {stats.upcoming.map((task) => (
                <div key={task.id} className="overviewUpcomingItem">
                  <div className="overviewUpcomingTask">{task.title}</div>
                  <div className="overviewUpcomingDate">
                    {new Date(task.date).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
});

export default StatsPanel;