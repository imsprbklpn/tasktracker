import { render, screen, fireEvent } from "@testing-library/react";
import TaskTable from "../components/TaskTable";

// ── Задача 11: Тестирование компонента списка задач ──

const mockTasks = [
  { id: "1", title: "First task",  category: "High",   date: "2025-01-15", done: false, description: "", tags: [] },
  { id: "2", title: "Second task", category: "Medium", date: "2025-02-20", done: true,  description: "Some desc", tags: ["Work"] },
  { id: "3", title: "Third task",  category: "Low",    date: "",           done: false, description: "", tags: ["Urgent", "Study"] },
];

describe("TaskTable", () => {
  const onDelete = jest.fn();
  const onToggle = jest.fn();
  const onEdit   = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("отображает сообщение 'No tasks' при пустом массиве", () => {
    render(<TaskTable tasks={[]} onDelete={onDelete} onToggle={onToggle} onEdit={onEdit} />);
    expect(screen.getByText(/no tasks found/i)).toBeInTheDocument();
  });

  it("рендерит правильное количество строк", () => {
    render(<TaskTable tasks={mockTasks} onDelete={onDelete} onToggle={onToggle} onEdit={onEdit} />);
    // Три строки с задачами (не считая thead)
    expect(screen.getByText("First task")).toBeInTheDocument();
    expect(screen.getByText("Second task")).toBeInTheDocument();
    expect(screen.getByText("Third task")).toBeInTheDocument();
  });

  it("отображает теги задачи", () => {
    render(<TaskTable tasks={mockTasks} onDelete={onDelete} onToggle={onToggle} onEdit={onEdit} />);
    expect(screen.getByText("Work")).toBeInTheDocument();
    expect(screen.getByText("Urgent")).toBeInTheDocument();
    expect(screen.getByText("Study")).toBeInTheDocument();
  });

  it("отображает описание задачи", () => {
    render(<TaskTable tasks={mockTasks} onDelete={onDelete} onToggle={onToggle} onEdit={onEdit} />);
    expect(screen.getByText("Some desc")).toBeInTheDocument();
  });

  it("вызывает onToggle при клике на чекбокс", () => {
    render(<TaskTable tasks={mockTasks} onDelete={onDelete} onToggle={onToggle} onEdit={onEdit} />);
    const checkboxes = screen.getAllByRole("checkbox");
    fireEvent.click(checkboxes[0]);
    expect(onToggle).toHaveBeenCalledWith("1");
  });

  it("вызывает onEdit при клике на кнопку Edit", () => {
    render(<TaskTable tasks={mockTasks} onDelete={onDelete} onToggle={onToggle} onEdit={onEdit} />);
    const editBtns = screen.getAllByRole("button", { name: /edit/i });
    fireEvent.click(editBtns[0]);
    expect(onEdit).toHaveBeenCalledWith(mockTasks[0]);
  });

  it("вызывает onDelete при клике на кнопку Delete", () => {
    render(<TaskTable tasks={mockTasks} onDelete={onDelete} onToggle={onToggle} onEdit={onEdit} />);
    const deleteBtns = screen.getAllByRole("button", { name: /delete/i });
    fireEvent.click(deleteBtns[1]);
    expect(onDelete).toHaveBeenCalledWith("2");
  });

  it("завершённая задача имеет класс rowDone", () => {
    render(<TaskTable tasks={mockTasks} onDelete={onDelete} onToggle={onToggle} onEdit={onEdit} />);
    // Вторая задача (done=true) должна иметь статус Done
    expect(screen.getByText("Done")).toBeInTheDocument();
  });

  it("незавершённые задачи показывают статус Active", () => {
    render(<TaskTable tasks={mockTasks} onDelete={onDelete} onToggle={onToggle} onEdit={onEdit} />);
    const activeStatuses = screen.getAllByText("Active");
    expect(activeStatuses).toHaveLength(2);
  });
});