import { memo } from "react";

const Filters = memo(function Filters({ categories, availableTags = [], filters, onChange }) {
  const selectedTags = filters.tags || [];

  const toggleTag = (tag) => {
    onChange((p) => {
      const tags = p.tags || [];
      const has = tags.includes(tag);
      return { ...p, tags: has ? tags.filter((t) => t !== tag) : [...tags, tag] };
    });
  };

  return (
    <div className="filtersBar">
      <select
        className="select"
        value={filters.category}
        onChange={(e) => onChange((p) => ({ ...p, category: e.target.value }))}
      >
        {categories.map((c) => (
          <option key={c} value={c}>{c}</option>
        ))}
      </select>

      <select
        className="select"
        value={filters.status}
        onChange={(e) => onChange((p) => ({ ...p, status: e.target.value }))}
      >
        <option value="All">All</option>
        <option value="Active">Active</option>
        <option value="Done">Done</option>
      </select>

      <select
        className="select"
        value={filters.sort}
        onChange={(e) => onChange((p) => ({ ...p, sort: e.target.value }))}
      >
        <option value="dateAsc">Date (asc)</option>
        <option value="dateDesc">Date (desc)</option>
        <option value="alphaAsc">Title (A-Z)</option>
        <option value="alphaDesc">Title (Z-A)</option>
      </select>

      {availableTags.length > 0 && (
        <div style={{ flexBasis: "100%", marginTop: 10 }}>
          <div style={{ fontSize: 12, opacity: 0.85, marginBottom: 6 }}>Tags</div>
          <div className="tagsRow">
            {availableTags.slice(0, 12).map((tag) => (
              <label key={tag} className="tagCheckbox">
                <input
                  type="checkbox"
                  checked={selectedTags.includes(tag)}
                  onChange={() => toggleTag(tag)}
                />
                <span className={`tagBadge ${selectedTags.includes(tag) ? "tagActive" : ""}`}>
                  {tag}
                </span>
              </label>
            ))}
          </div>

          {selectedTags.length > 0 && (
            <div style={{ marginTop: 8 }}>
              <button
                type="button"
                className="btn"
                onClick={() => onChange((p) => ({ ...p, tags: [] }))}
              >
                Clear tags
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
});

export default Filters;