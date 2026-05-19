import { render, screen, fireEvent } from "@testing-library/react";
import TaskList from "../components/TaskListRenderProps";

const mockTasks = [
  { id: "1", title: "Alpha Task", category: "High",   date: "2025-01-01", done: false, tags: [] },
  { id: "2", title: "Beta Task",  category: "Low",    date: "2025-03-01", done: true,  tags: [] },
  { id: "3", title: "Gamma Task", category: "Medium", date: "2025-02-01", done: false, tags: [] },
];

describe("TaskList (Render Props)", () => {
  test("вызывает render-функцию и отображает все задачи", () => {
    render(
      <TaskList tasks={mockTasks}>
        {({ tasks }) => (
          <ul>
            {tasks.map((t) => <li key={t.id}>{t.title}</li>)}
          </ul>
        )}
      </TaskList>
    );
    expect(screen.getByText("Alpha Task")).toBeInTheDocument();
    expect(screen.getByText("Beta Task")).toBeInTheDocument();
    expect(screen.getByText("Gamma Task")).toBeInTheDocument();
  });

  test("передаёт правильное количество задач", () => {
    let count = 0;
    render(
      <TaskList tasks={mockTasks}>
        {({ tasks }) => { count = tasks.length; return <div>{tasks.length}</div>; }}
      </TaskList>
    );
    expect(count).toBe(3);
  });

  test("фильтрует по статусу Done через setters", () => {
    render(
      <TaskList tasks={mockTasks}>
        {({ tasks, setters }) => (
          <div>
            <button onClick={() => setters.setStatus("Done")}>Show Done</button>
            <ul>{tasks.map((t) => <li key={t.id}>{t.title}</li>)}</ul>
          </div>
        )}
      </TaskList>
    );
    fireEvent.click(screen.getByText("Show Done"));
    expect(screen.getByText("Beta Task")).toBeInTheDocument();
    expect(screen.queryByText("Alpha Task")).not.toBeInTheDocument();
  });

  test("фильтрует по категории через setters", () => {
    render(
      <TaskList tasks={mockTasks}>
        {({ tasks, setters }) => (
          <div>
            <button onClick={() => setters.setCategory("High")}>Only High</button>
            <ul>{tasks.map((t) => <li key={t.id}>{t.title}</li>)}</ul>
          </div>
        )}
      </TaskList>
    );
    fireEvent.click(screen.getByText("Only High"));
    expect(screen.getByText("Alpha Task")).toBeInTheDocument();
    expect(screen.queryByText("Beta Task")).not.toBeInTheDocument();
  });

  test("сортирует по названию A-Z через setters", () => {
    render(
      <TaskList tasks={mockTasks}>
        {({ tasks, setters }) => (
          <div>
            <button onClick={() => setters.setSort("alphaAsc")}>Sort A-Z</button>
            <ul>{tasks.map((t) => <li key={t.id}>{t.title}</li>)}</ul>
          </div>
        )}
      </TaskList>
    );
    fireEvent.click(screen.getByText("Sort A-Z"));
    const items = screen.getAllByRole("listitem");
    expect(items[0].textContent).toBe("Alpha Task");
    expect(items[1].textContent).toBe("Beta Task");
    expect(items[2].textContent).toBe("Gamma Task");
  });

  test("передаёт filters объект в render-функцию", () => {
    let receivedFilters = null;
    render(
      <TaskList tasks={mockTasks}>
        {({ tasks, filters }) => {
          receivedFilters = filters;
          return <div>{tasks.length}</div>;
        }}
      </TaskList>
    );
    expect(receivedFilters).toHaveProperty("category", "All");
    expect(receivedFilters).toHaveProperty("status", "All");
    expect(receivedFilters).toHaveProperty("sort", "dateAsc");
  });
});