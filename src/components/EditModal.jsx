import { useEffect, useRef, useState, useCallback } from "react";

const AVAILABLE_TAGS = ["Urgent", "Study", "Work", "Personal", "Health"];

function validate(title, description) {
  const errors = {};
  if (!title.trim()) {
    errors.title = "Title is required";
  } else if (title.trim().length < 3) {
    errors.title = "Title is too short (min 3 characters)";
  } else if (title.trim().length > 100) {
    errors.title = "Title is too long (max 100 characters)";
  }
  if (description.length > 300) {
    errors.description = "Description is too long (max 300 characters)";
  }
  return errors;
}

export default function EditModal({ task, onClose, onSave }) {
  // Важно: компонент будет ремонтироваться при смене task (см. key в TasksPage),
  // поэтому начальное состояние можно брать прямо из пропса, без setState внутри useEffect.
  const [title, setTitle] = useState(() => task?.title ?? "");
  const [date, setDate] = useState(() => task?.date ?? "");
  const [category, setCategory] = useState(() => task?.category ?? "Medium");
  const [description, setDescription] = useState(() => task?.description ?? "");
  const [tags, setTags] = useState(() => task?.tags ?? []);
  const [customTag, setCustomTag] = useState("");
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  const titleRef = useRef(null);

  const handleTagToggle = useCallback((tag) => {
    setTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  }, []);

  const addCustomTag = useCallback(() => {
    const tag = customTag.trim();
    if (!tag || tags.includes(tag)) return;
    setTags((prev) => [...prev, tag]);
    setCustomTag("");
  }, [customTag, tags]);

  const handleCustomTagKeyDown = useCallback((e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addCustomTag();
    }
  }, [addCustomTag]);

  const removeTag = useCallback((tag) => {
    setTags((prev) => prev.filter((t) => t !== tag));
  }, []);

  useEffect(() => {
    // Удобство: сразу фокус на поле ввода при открытии модалки.
    if (!task) return;
    titleRef.current?.focus();
  }, [task]);

  useEffect(() => {
    if (!task) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [task, onClose]);

  if (!task) return null;

  const handleTitleChange = (e) => {
    const val = e.target.value;
    setTitle(val);
    if (touched.title) {
      const errs = validate(val, description);
      setErrors((prev) => ({ ...prev, title: errs.title }));
    }
  };

  const handleDescriptionChange = (e) => {
    const val = e.target.value;
    setDescription(val);
    if (touched.description) {
      const errs = validate(title, val);
      setErrors((prev) => ({ ...prev, description: errs.description }));
    }
  };

  const handleBlur = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const errs = validate(title, description);
    setErrors((prev) => ({ ...prev, [field]: errs[field] }));
  };

  function submit(e) {
    e.preventDefault();
    setTouched({ title: true, description: true });
    const errs = validate(title, description);
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;
    onSave({ id: task.id, title: title.trim(), date, category, description, tags });
  }

  const titleLength = title.trim().length;
  const titleHint =
    titleLength === 0 ? null
    : titleLength < 3 ? "Too short"
    : titleLength <= 100 ? "✓ Good"
    : null;

  return (
    <div className="modalOverlay" onMouseDown={onClose}>
      <div className="modal" onMouseDown={(e) => e.stopPropagation()}>
        <div className="modalHeader">
          <h3>Edit Task</h3>
          <button className="btn" onClick={onClose}>Close</button>
        </div>

        <form className="form" onSubmit={submit}>
          <label className="label">
            Task *
            <input
              ref={titleRef}
              className={`input ${errors.title ? "inputError" : touched.title && !errors.title ? "inputOk" : ""}`}
              value={title}
              onChange={handleTitleChange}
              onBlur={() => handleBlur("title")}
            />
            {errors.title && <span className="fieldError">{errors.title}</span>}
            {!errors.title && titleHint && (
              <span className={`fieldHint ${titleHint === "✓ Good" ? "hintOk" : "hintWarn"}`}>
                {titleHint}
              </span>
            )}
          </label>

          <label className="label">
            Description
            <textarea
              className={`input ${errors.description ? "inputError" : ""}`}
              rows={2}
              value={description}
              onChange={handleDescriptionChange}
              onBlur={() => handleBlur("description")}
              placeholder="Optional details..."
            />
            <span className={`charCount ${description.length > 280 ? "charWarn" : ""}`}>
              {description.length}/300
            </span>
            {errors.description && <span className="fieldError">{errors.description}</span>}
          </label>

          <div className="row">
            <label className="label">
              Date
              <input
                className="input"
                type="datetime-local"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </label>
            <label className="label">
              Priority
              <select
                className="select"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </label>
          </div>

          <div className="label">
            Tags
            <div className="tagsRow">
              {AVAILABLE_TAGS.map((tag) => (
                <label key={tag} className="tagCheckbox">
                  <input
                    type="checkbox"
                    checked={tags.includes(tag)}
                    onChange={() => handleTagToggle(tag)}
                  />
                  <span className={`tagBadge ${tags.includes(tag) ? "tagActive" : ""}`}>
                    {tag}
                  </span>
                </label>
              ))}
            </div>

            <div className="customTagRow">
              <input
                className="input customTagInput"
                value={customTag}
                onChange={(e) => setCustomTag(e.target.value)}
                onKeyDown={handleCustomTagKeyDown}
                placeholder="Add custom tag..."
              />
              <button
                type="button"
                className="btn tagAddBtn"
                onClick={addCustomTag}
                disabled={!customTag.trim()}
              >
                +
              </button>
            </div>

            {tags.filter((t) => !AVAILABLE_TAGS.includes(t)).length > 0 && (
              <div className="tagsRow">
                {tags
                  .filter((t) => !AVAILABLE_TAGS.includes(t))
                  .map((tag) => (
                    <span key={tag} className="tagBadge tagActive tagRemovable">
                      {tag}
                      <button
                        type="button"
                        className="tagRemoveBtn"
                        onClick={() => removeTag(tag)}
                      >
                        ×
                      </button>
                    </span>
                  ))}
              </div>
            )}
          </div>

          <button className="btn primary" type="submit">Save Changes</button>
        </form>
      </div>
    </div>
  );
}