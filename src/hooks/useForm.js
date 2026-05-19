import { useState, useCallback } from "react";

/**
 * useForm — кастомный хук для управления состоянием формы.
 *
 * @param {Object} initialValues  — начальные значения полей
 * @param {Function} validateFn   — функция валидации, принимает values, возвращает { field: "error" }
 * @returns {{ values, errors, touched, handleChange, handleBlur, reset, setValues }}
 */
export function useForm(initialValues = {}, validateFn = () => ({})) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  // Обновить одно поле
  const handleChange = useCallback(
    (field, value) => {
      setValues((prev) => {
        const next = { ...prev, [field]: value };
        // Валидируем "на лету", только если поле уже трогали
        if (touched[field]) {
          const errs = validateFn(next);
          setErrors((e) => ({ ...e, [field]: errs[field] }));
        }
        return next;
      });
    },
    [touched, validateFn]
  );

  // Пометить поле как "тронутое" при потере фокуса
  const handleBlur = useCallback(
    (field) => {
      setTouched((prev) => ({ ...prev, [field]: true }));
      const errs = validateFn(values);
      setErrors((prev) => ({ ...prev, [field]: errs[field] }));
    },
    [values, validateFn]
  );

  // Валидировать всю форму (вызывается перед Submit)
  const validateAll = useCallback(() => {
    const allTouched = Object.keys(values).reduce(
      (acc, k) => ({ ...acc, [k]: true }),
      {}
    );
    setTouched(allTouched);
    const errs = validateFn(values);
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }, [values, validateFn]);

  // Сбросить форму к начальным значениям
  const reset = useCallback(() => {
    setValues(initialValues);
    setErrors({});
    setTouched({});
  }, [initialValues]);

  return {
    values,
    errors,
    touched,
    handleChange,
    handleBlur,
    validateAll,
    setValues,
    reset,
  };
}