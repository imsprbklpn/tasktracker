import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import TaskForm from "../components/TaskForm";
import { vi } from 'vitest';

const mockAddTask = vi.fn();
vi.mock("../context/TaskContext", () => ({
  useTasks: () => ({ addTask: mockAddTask }),
}));

describe("TaskForm", () => {
  beforeEach(() => {
    mockAddTask.mockClear();
  });

  it("рендерит поля формы", () => {
    render(<TaskForm />);
    expect(screen.getByPlaceholderText(/prepare presentation/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/optional details/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /add task/i })).toBeInTheDocument();
  });

  it("показывает ошибку 'Title is required' при пустом submit", async () => {
    render(<TaskForm />);
    fireEvent.click(screen.getByRole("button", { name: /add task/i }));
    await waitFor(() => {
      expect(screen.getByText(/title is required/i)).toBeInTheDocument();
    });
    expect(mockAddTask).not.toHaveBeenCalled();
  });

  it("показывает ошибку 'too short' если заголовок менее 3 символов", async () => {
    render(<TaskForm />);
    await userEvent.type(screen.getByPlaceholderText(/prepare presentation/i), "AB");
    fireEvent.blur(screen.getByPlaceholderText(/prepare presentation/i));
    await waitFor(() => {
      expect(screen.getByText(/too short/i)).toBeInTheDocument();
    });
  });

  it("убирает ошибку когда заголовок становится валидным", async () => {
    render(<TaskForm />);
    const input = screen.getByPlaceholderText(/prepare presentation/i);
    await userEvent.type(input, "AB");
    fireEvent.blur(input);
    await waitFor(() => expect(screen.getByText(/too short/i)).toBeInTheDocument());

    await userEvent.clear(input);
    await userEvent.type(input, "Valid task title");
    await waitFor(() => expect(screen.queryByText(/too short/i)).not.toBeInTheDocument());
  });

  it("вызывает addTask с правильными данными при валидном submit", async () => {
    render(<TaskForm />);
    await userEvent.type(screen.getByPlaceholderText(/prepare presentation/i), "My test task");
    fireEvent.click(screen.getByRole("button", { name: /add task/i }));
    await waitFor(() => {
      expect(mockAddTask).toHaveBeenCalledWith(
        expect.objectContaining({ title: "My test task" })
      );
    });
  });

  it("сбрасывает поля после успешного submit", async () => {
    render(<TaskForm />);
    const input = screen.getByPlaceholderText(/prepare presentation/i);
    await userEvent.type(input, "Some task name");
    fireEvent.click(screen.getByRole("button", { name: /add task/i }));
    await waitFor(() => {
      expect(input.value).toBe("");
    });
  });

  it("показывает счётчик символов описания", async () => {
    render(<TaskForm />);
    const textarea = screen.getByPlaceholderText(/optional details/i);
    await userEvent.type(textarea, "Hello");
    expect(screen.getByText("5/300")).toBeInTheDocument();
  });
});