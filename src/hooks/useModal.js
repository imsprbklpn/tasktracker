import { useState, useCallback } from "react";

/**
 * useModal — кастомный хук для управления модальными окнами.
 *
 * @param {any} initialData — начальные данные (null = модалка закрыта)
 * @returns {{ isOpen, data, open, close }}
 *
 * Использование:
 *   const { isOpen, data, open, close } = useModal();
 *   // Открыть с данными (например, задача для редактирования):
 *   open(task)
 *   // Открыть без данных (например, подтверждение):
 *   open()
 */
export function useModal(initialData = null) {
  const [data, setData] = useState(initialData);
  const [isOpen, setIsOpen] = useState(false);

  const open = useCallback((payload = null) => {
    setData(payload);
    setIsOpen(true);
  }, []);

  const close = useCallback(() => {
    setIsOpen(false);
    setData(null);
  }, []);

  return { isOpen, data, open, close };
}