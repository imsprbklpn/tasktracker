import { useCallback } from "react";
import { useTasks } from "../context/TaskContext";
import { useForm } from "../hooks/useForm";

const AVAILABLE_TAGS = ["Urgent", "Study", "Work", "Personal", "Health"];

const INITIAL = { title: "", date: "", category: "Medium", description: "", tags: [], customTag: "" };

function validate(values) {
  const errors = {};
  if (!values.title.trim()) {
    errors.title = "Title is required";
  } else if (values.title.trim().length < 3) {
    errors.title = "Title is too short (min 3 characters)";
  } else if (values.title.trim().length > 100) {
    errors.title = "Title is too long (max 100 characters)";
  }
  if (values.description.length > 300) {
    errors.description = "Description is too long (max 300 characters)";
  }
  return errors;
}

export default function TaskForm() {
  const { addTask } = useTasks();
  const { values, errors, touched, handleChange, handleBlur, validateAll, reset, setValues } =
    useForm(INITIAL, validate);

  const handleTagToggle = useCallback((tag) => {
    setValues((prev) => ({
      ...prev,
      tags: prev.tags.includes(tag)
        ? prev.tags.filter((t) => t !== tag)
        : [...prev.tags, tag],
    }));
  }, [setValues]);

  const addCustomTag = useCallback(() => {
    const tag = values.customTag.trim();
    if (!tag || values.tags.includes(tag)) return;
    setValues((prev) => ({ ...prev, tags: [...prev.tags, tag], customTag: "" }));
  }, [values.customTag, values.tags, setValues]);

  const removeTag = useCallback((tag) => {
    setValues((prev) => ({ ...prev, tags: prev.tags.filter((t) => t !== tag) }));
  }, [setValues]);

  function submit(e) {
    e.preventDefault();
    if (!validateAll()) return;
    addTask({
      title: values.title,
      date: values.date,
      category: values.category,
      description: values.description,
      tags: values.tags,
    });
    reset();
  }

  const titleLength = values.title.trim().length;
  const titleHint =
    titleLength === 0 ? null
    : titleLength < 3 ? "Too short"
    : titleLength <= 100 ? "✓ Good"
    : null;

  return (
    <form className="form" onSubmit={submit}>
      {/* Title */}
      <label className="label">
        Task *
        <input
          id="taskFormTitle"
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

      {/* Description */}
      <label className="label">
        Description
        <textarea
          className={`input ${errors.description ? "inputError" : ""}`}
          rows={2}
          value={values.description}
          onChange={(e) => handleChange("description", e.target.value)}
          onBlur={() => handleBlur("description")}
          placeholder="Optional details..."
        />
        <span className={`charCount ${values.description.length > 280 ? "charWarn" : ""}`}>
          {values.description.length}/300
        </span>
        {errors.description && <span className="fieldError">{errors.description}</span>}
      </label>

      <div className="row">
        <label className="label">
          Date
          <input
            className="input"
            type="datetime-local"
            value={values.date}
            onChange={(e) => handleChange("date", e.target.value)}
          />
        </label>
        <label className="label">
          Priority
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
      </div>

      {/* Tags */}
      <div className="label">
        Tags
        <div className="tagsRow">
          {AVAILABLE_TAGS.map((tag) => (
            <label key={tag} className="tagCheckbox">
              <input type="checkbox" checked={values.tags.includes(tag)} onChange={() => handleTagToggle(tag)} />
              <span className={`tagBadge ${values.tags.includes(tag) ? "tagActive" : ""}`}>{tag}</span>
            </label>
          ))}
        </div>
        <div className="customTagRow">
          <input
            className="input customTagInput"
            value={values.customTag}
            onChange={(e) => handleChange("customTag", e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addCustomTag(); } }}
            placeholder="Add custom tag..."
          />
          <button type="button" className="btn tagAddBtn" onClick={addCustomTag} disabled={!values.customTag.trim()}>+</button>
        </div>
        {values.tags.filter((t) => !AVAILABLE_TAGS.includes(t)).length > 0 && (
          <div className="tagsRow">
            {values.tags.filter((t) => !AVAILABLE_TAGS.includes(t)).map((tag) => (
              <span key={tag} className="tagBadge tagActive tagRemovable">
                {tag}
                <button type="button" className="tagRemoveBtn" onClick={() => removeTag(tag)}>×</button>
              </span>
            ))}
          </div>
        )}
      </div>

      <button className="btn primary" type="submit">Add Task</button>
    </form>
  );
}