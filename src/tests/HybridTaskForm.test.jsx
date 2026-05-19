import { render, screen, fireEvent } from "@testing-library/react";
import HybridTaskForm from "../components/HybridTaskForm";

describe("HybridTaskForm", () => {
  test("отображает все поля формы", () => {
    render(<HybridTaskForm onAdd={jest.fn()} />);
    expect(screen.getByPlaceholderText(/prepare presentation/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/optional details/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /add task/i })).toBeInTheDocument();
  });

  test("показывает ошибку если title пустой", () => {
    render(<HybridTaskForm onAdd={jest.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: /add task/i }));
    expect(screen.getByText(/title is required/i)).toBeInTheDocument();
  });

  test("показывает ошибку если title короче 3 символов", () => {
    render(<HybridTaskForm onAdd={jest.fn()} />);
    fireEvent.change(screen.getByPlaceholderText(/prepare presentation/i), {
      target: { value: "ab" },
    });
    fireEvent.click(screen.getByRole("button", { name: /add task/i }));
    expect(screen.getByText(/too short/i)).toBeInTheDocument();
  });

  test("не вызывает onAdd при невалидных данных", () => {
    const onAdd = jest.fn();
    render(<HybridTaskForm onAdd={onAdd} />);
    fireEvent.click(screen.getByRole("button", { name: /add task/i }));
    expect(onAdd).not.toHaveBeenCalled();
  });

  test("вызывает onAdd с правильными данными при валидном сабмите", () => {
    const onAdd = jest.fn();
    render(<HybridTaskForm onAdd={onAdd} />);
    fireEvent.change(screen.getByPlaceholderText(/prepare presentation/i), {
      target: { value: "Valid Task Name" },
    });
    fireEvent.change(screen.getByPlaceholderText(/optional details/i), {
      target: { value: "Some description" },
    });
    fireEvent.click(screen.getByRole("button", { name: /add task/i }));
    expect(onAdd).toHaveBeenCalledWith(
      expect.objectContaining({
        title: "Valid Task Name",
        description: "Some description",
      })
    );
  });

  test("сбрасывает управляемые поля после сабмита", () => {
    render(<HybridTaskForm onAdd={jest.fn()} />);
    const input = screen.getByPlaceholderText(/prepare presentation/i);
    fireEvent.change(input, { target: { value: "Valid Task Name" } });
    fireEvent.click(screen.getByRole("button", { name: /add task/i }));
    expect(input.value).toBe("");
  });

  test("отображает метки Controlled и Ref", () => {
    render(<HybridTaskForm onAdd={jest.fn()} />);
    const controlledBadges = screen.getAllByText("Controlled");
    const refBadges = screen.getAllByText("Ref");
    expect(controlledBadges.length).toBeGreaterThan(0);
    expect(refBadges.length).toBeGreaterThan(0);
  });
});