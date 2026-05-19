import { render, screen, fireEvent } from "@testing-library/react";
import TaskCard from "../components/TaskCard";

const mockTask = {
  id: "1",
  title: "Test Task",
  category: "High",
  date: "2025-04-01",
  done: false,
  description: "Some description",
  tags: ["Work", "Urgent"],
};

function renderCard(task = mockTask, overrides = {}) {
  const onDelete = overrides.onDelete || jest.fn();
  const onEdit   = overrides.onEdit   || jest.fn();

  return render(
    <TaskCard task={task} onDelete={onDelete} onEdit={onEdit}>
      <TaskCard.Header />
      <TaskCard.Body />
      <TaskCard.Footer />
    </TaskCard>
  );
}

describe("TaskCard (Compound Components)", () => {
  test("отображает название задачи", () => {
    renderCard();
    expect(screen.getByText("Test Task")).toBeInTheDocument();
  });

  test("отображает категорию в Header", () => {
    renderCard();
    expect(screen.getByText("High")).toBeInTheDocument();
  });

  test("отображает теги в Header", () => {
    renderCard();
    expect(screen.getByText("Work")).toBeInTheDocument();
    expect(screen.getByText("Urgent")).toBeInTheDocument();
  });

  test("по умолчанию описание скрыто", () => {
    renderCard();
    expect(screen.queryByText("Some description")).not.toBeInTheDocument();
  });

  test("при клике на ▼ показывает описание", () => {
    renderCard();
    fireEvent.click(screen.getByText("▼"));
    expect(screen.getByText("Some description")).toBeInTheDocument();
  });

  test("при повторном клике скрывает описание", () => {
    renderCard();
    fireEvent.click(screen.getByText("▼"));
    fireEvent.click(screen.getByText("▲"));
    expect(screen.queryByText("Some description")).not.toBeInTheDocument();
  });

  test("показывает статус Active для невыполненной задачи", () => {
    renderCard();
    expect(screen.getByText("Active")).toBeInTheDocument();
  });

  test("показывает статус Done для выполненной задачи", () => {
    renderCard({ ...mockTask, done: true });
    expect(screen.getByText("Done")).toBeInTheDocument();
  });

  test("вызывает onEdit при клике на Edit", () => {
    const onEdit = jest.fn();
    renderCard(mockTask, { onEdit });
    fireEvent.click(screen.getByRole("button", { name: /edit/i }));
    expect(onEdit).toHaveBeenCalledWith(mockTask);
  });

  test("вызывает onDelete при клике на Delete", () => {
    const onDelete = jest.fn();
    renderCard(mockTask, { onDelete });
    fireEvent.click(screen.getByRole("button", { name: /delete/i }));
    expect(onDelete).toHaveBeenCalledWith("1");
  });
});