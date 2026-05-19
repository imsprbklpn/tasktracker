import { renderHook, act } from "@testing-library/react";
import { useForm } from "../hooks/useForm";

// Валидатор, который будем использовать в тестах
function validate(values) {
  const errors = {};
  if (!values.title?.trim()) {
    errors.title = "Title is required";
  } else if (values.title.trim().length < 3) {
    errors.title = "Title is too short (min 3 characters)";
  }
  if (values.description?.length > 300) {
    errors.description = "Description is too long (max 300 characters)";
  }
  return errors;
}

const INITIAL = { title: "", description: "", category: "Medium" };

describe("useForm", () => {
  // ── Задача 9: Тестирование кастомного хука useForm ──

  it("инициализируется начальными значениями", () => {
    const { result } = renderHook(() => useForm(INITIAL, validate));
    expect(result.current.values).toEqual(INITIAL);
    expect(result.current.errors).toEqual({});
    expect(result.current.touched).toEqual({});
  });

  it("handleChange обновляет значение поля", () => {
    const { result } = renderHook(() => useForm(INITIAL, validate));
    act(() => {
      result.current.handleChange("title", "My task");
    });
    expect(result.current.values.title).toBe("My task");
  });

  it("handleChange не показывает ошибку если поле не тронуто", () => {
    const { result } = renderHook(() => useForm(INITIAL, validate));
    act(() => {
      result.current.handleChange("title", "AB"); // слишком короткое
    });
    expect(result.current.errors.title).toBeUndefined();
  });

  it("handleBlur помечает поле как touched и показывает ошибку", () => {
    const { result } = renderHook(() => useForm(INITIAL, validate));
    act(() => {
      result.current.handleBlur("title"); // title пустой
    });
    expect(result.current.touched.title).toBe(true);
    expect(result.current.errors.title).toBe("Title is required");
  });

  it("после handleBlur живая валидация работает при handleChange", () => {
    const { result } = renderHook(() => useForm(INITIAL, validate));
    act(() => {
      result.current.handleBlur("title");
    });
    act(() => {
      result.current.handleChange("title", "AB");
    });
    expect(result.current.errors.title).toBe("Title is too short (min 3 characters)");
    act(() => {
      result.current.handleChange("title", "Valid Title");
    });
    expect(result.current.errors.title).toBeUndefined();
  });

  it("validateAll возвращает false при невалидных данных", () => {
    const { result } = renderHook(() => useForm(INITIAL, validate));
    let isValid;
    act(() => {
      isValid = result.current.validateAll();
    });
    expect(isValid).toBe(false);
    expect(result.current.errors.title).toBeTruthy();
    expect(result.current.touched.title).toBe(true);
  });

  it("validateAll возвращает true при валидных данных", () => {
    const { result } = renderHook(() =>
      useForm({ ...INITIAL, title: "Valid task name" }, validate)
    );
    let isValid;
    act(() => {
      isValid = result.current.validateAll();
    });
    expect(isValid).toBe(true);
    expect(result.current.errors).toEqual({});
  });

  it("reset сбрасывает форму к начальным значениям", () => {
    const { result } = renderHook(() => useForm(INITIAL, validate));
    act(() => {
      result.current.handleChange("title", "Some task");
      result.current.handleBlur("title");
    });
    act(() => {
      result.current.reset();
    });
    expect(result.current.values).toEqual(INITIAL);
    expect(result.current.errors).toEqual({});
    expect(result.current.touched).toEqual({});
  });
});