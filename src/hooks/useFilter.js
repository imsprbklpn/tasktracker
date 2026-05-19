import { useMemo } from "react";

/**
 * useFilter — кастомный хук для фильтрации массива элементов.
 *
 * @param {Array}  items    — исходный массив
 * @param {Object} filters  — параметры фильтрации:
 *   {
 *     category: string,   // значение поля category ("All" = не фильтровать)
 *     status:   string,   // "All" | "Active" | "Done"
 *     sort:     string,   // "dateAsc" | "dateDesc" | "alphaAsc" | "alphaDesc"
 *     tags:     string[], // массив тегов (пустой = не фильтровать)
 *   }
 * @returns {Array} — отфильтрованный и отсортированный массив
 */
export function useFilter(items = [], filters = {}) {
  const { category = "All", status = "All", sort = "dateAsc", tags = [] } = filters;

  return useMemo(() => {
    let result = [...items];

    // Фильтр по категории / приоритету
    if (category && category !== "All") {
      result = result.filter((item) => item.category === category);
    }

    // Фильтр по статусу
    if (status === "Done")   result = result.filter((item) => item.done);
    if (status === "Active") result = result.filter((item) => !item.done);

    // Фильтр по тегам (элемент должен иметь хотя бы один из выбранных тегов)
    if (tags.length > 0) {
      result = result.filter(
        (item) => item.tags && item.tags.some((t) => tags.includes(t))
      );
    }

    // Сортировка
    const cmpDate = (a, b) => {
      if (!a.date && !b.date) return 0;
      if (!a.date) return 1;
      if (!b.date) return -1;
      return a.date.localeCompare(b.date);
    };

    switch (sort) {
      case "dateAsc":   result.sort(cmpDate); break;
      case "dateDesc":  result.sort((a, b) => cmpDate(b, a)); break;
      case "alphaAsc":
        result.sort((a, b) =>
          a.title.toLowerCase().localeCompare(b.title.toLowerCase())
        );
        break;
      case "alphaDesc":
        result.sort((a, b) =>
          b.title.toLowerCase().localeCompare(a.title.toLowerCase())
        );
        break;
      default: break;
    }

    return result;
  }, [items, category, status, sort, tags]);
}