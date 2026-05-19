import { renderHook, waitFor } from "@testing-library/react";
import { useFetch } from "../hooks/useFetch";

// ── Задача 12: Тестирование хука useFetch с mock API ──

describe("useFetch", () => {
  beforeEach(() => {
    global.fetch = jest.fn();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("начальное состояние: data=null, loading=false, error=null", () => {
    global.fetch = jest.fn(() => new Promise(() => {})); // никогда не резолвится
    const { result } = renderHook(() => useFetch(null)); // null url — не делаем запрос
    expect(result.current.data).toBeNull();
    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBeNull();
  });

  it("loading=true во время запроса", async () => {
    global.fetch = jest.fn(() => new Promise(() => {})); // pending forever
    const { result } = renderHook(() => useFetch("https://example.com/api"));
    expect(result.current.loading).toBe(true);
  });

  it("успешный запрос: data заполняется, loading=false, error=null", async () => {
    const mockData = [{ id: 1, title: "Task 1" }];
    global.fetch = jest.fn().mockResolvedValueOnce({
      ok: true,
      json: async () => mockData,
    });

    const { result } = renderHook(() => useFetch("https://example.com/api/tasks"));

    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.data).toEqual(mockData);
    expect(result.current.error).toBeNull();
  });

  it("HTTP ошибка: error содержит сообщение, data=null", async () => {
    global.fetch = jest.fn().mockResolvedValueOnce({
      ok: false,
      status: 404,
    });

    const { result } = renderHook(() => useFetch("https://example.com/api/tasks"));

    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.error).toMatch(/404/);
    expect(result.current.data).toBeNull();
  });

  it("сетевая ошибка (fetch throws): error содержит сообщение", async () => {
    global.fetch = jest.fn().mockRejectedValueOnce(new Error("Network error"));

    const { result } = renderHook(() => useFetch("https://example.com/api/tasks"));

    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.error).toBe("Network error");
    expect(result.current.data).toBeNull();
  });

  it("refetch повторно вызывает fetch", async () => {
    const mockData = { id: 1 };
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => mockData,
    });

    const { result } = renderHook(() => useFetch("https://example.com/api/tasks"));

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(global.fetch).toHaveBeenCalledTimes(1);

    await waitFor(() => result.current.refetch());
    expect(global.fetch).toHaveBeenCalledTimes(2);
  });

  it("не делает запрос если url=null", () => {
    global.fetch = jest.fn();
    renderHook(() => useFetch(null));
    expect(global.fetch).not.toHaveBeenCalled();
  });
});