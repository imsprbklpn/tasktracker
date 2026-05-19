import { Link } from "react-router-dom";
import { useTasks } from "../context/TaskContext";

export default function HomePage() {
  const { tasks } = useTasks();
  const done = tasks.filter((t) => t.done).length;
  const active = tasks.length - done;

  return (
    <div className="homePage">
      <div className="homeHero">
        <h1 className="heroTitle">TASK MANAGER</h1>
        <p className="heroSub">Stay organized. Track your progress. Get things done.</p>
        <Link to="/tasks" className="btn primary homeBtn">
          Go to My Tasks -&gt;
        </Link>
      </div>

      <div className="homeCards">
        <div className="card homeStatCard">
          <div className="homeStatValue">{tasks.length}</div>
          <div className="homeStatLabel">Total Tasks</div>
        </div>
        <div className="card homeStatCard">
          <div className="homeStatValue" style={{ color: "var(--accent)" }}>{active}</div>
          <div className="homeStatLabel">In Progress</div>
        </div>
        <div className="card homeStatCard">
          <div className="homeStatValue" style={{ color: "rgba(22,101,52,0.85)" }}>{done}</div>
          <div className="homeStatLabel">Completed</div>
        </div>
      </div>

      <div className="card homeInfo">
        <h3 className="cardTitle">What can you do?</h3>
        <ul className="homeList">
          <li>Add tasks with date, priority, and tags</li>
          <li>Edit or delete tasks anytime</li>
          <li>Filter by category, status, and tags</li>
          <li>Track your progress visually</li>
        </ul>
      </div>
    </div>
  );
}
