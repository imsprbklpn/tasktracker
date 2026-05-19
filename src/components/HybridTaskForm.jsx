import { useRef } from "react";
import { useForm } from "../hooks/useForm";

/**
 * HybridTaskForm — гибридная форма
 * title, category — управляемые (через useForm / useState)
 * description, date — неуправляемые (через useRef)
 */

function validate(values) {
  const errors = {};
  if (!values.title.trim()) {
    errors.title = "Title is required";
  } else if (values.title.trim().length < 3) {
    errors.title = "Title is too short (min 3 characters)";
  }
  return errors;
}

const INITIAL = { title: "", category: "Medium" };

export default function HybridTaskForm({ onAdd }) {
  // Управляемые поля — через useForm
  const { values, errors, touched, handleChange, handleBlur, validateAll, reset } =
    useForm(INITIAL, validate);

  // Неуправляемые поля — через useRef
  const descriptionRef = useRef(null);
  const dateRef        = useRef(null);

  function submit(e) {
    e.preventDefault();
    if (!validateAll()) return;

    // Собираем данные из обоих источников
    onAdd({
      title:       values.title,
      category:    values.category,
      description: descriptionRef.current?.value || "",
      date:        dateRef.current?.value || "",
    });

    // Сбрасываем управляемые поля
    reset();
    // Сбрасываем неуправляемые поля вручную
    if (descriptionRef.current) descriptionRef.current.value = "";
    if (dateRef.current)        dateRef.current.value = "";
  }

  const titleLength = values.title.trim().length;
  const titleHint =
    titleLength === 0 ? null
    : titleLength < 3 ? "Too short"
    : "✓ Good";

  return (
    <form className="form" onSubmit={submit}>
      <div className="hybridFormNote">
        <span className="hybridBadge controlled">Controlled</span> — управляется через useState
        &nbsp;|&nbsp;
        <span className="hybridBadge uncontrolled">Ref</span> — управляется через useRef
      </div>

      {/* Управляемое поле — title */}
      <label className="label">
        Task * <span className="hybridBadge controlled">Controlled</span>
        <input
          className={`input ${errors.title ? "inputError" : touched.title && !errors.title ? "inputOk" : ""}`}
          value={values.title}
          onChange={(e) => handleChange("title", e.target.value)}
          onBlur={() => handleBlur("title")}
          placeholder="e.g. Prepare presentation"
        />
        {errors.title && <span className="fieldError">{errors.title}</span>}
        {!errors.title && titleHint && (
          <span className={`fieldHint ${titleHint === "✓ Good" ? "hintOk" : "hintWarn"}`}>
            {titleHint}
          </span>
        )}
      </label>

      {/* Управляемое поле — category */}
      <label className="label">
        Priority <span className="hybridBadge controlled">Controlled</span>
        <select
          className="select"
          value={values.category}
          onChange={(e) => handleChange("category", e.target.value)}
        >
          <option value="Low">Low</option>
          <option value="Medium">Medium</option>
          <option value="High">High</option>
        </select>
      </label>

      <div className="row">
        {/* Неуправляемое поле — date */}
        <label className="label">
          Date <span className="hybridBadge uncontrolled">Ref</span>
          <input
            className="input"
            type="datetime-local"
            ref={dateRef}
          />
        </label>

        {/* Неуправляемое поле — description */}
        <label className="label">
          Description <span className="hybridBadge uncontrolled">Ref</span>
          <input
            className="input"
            ref={descriptionRef}
            placeholder="Optional details..."
          />
        </label>
      </div>

      <button className="btn primary" type="submit">Add Task</button>
    </form>
  );
}