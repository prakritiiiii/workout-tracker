function WorkoutFilters({ filters, onChange, exerciseNames, onClear, shown, total }) {
  const update = (field) => (e) =>
    onChange({ ...filters, [field]: e.target.value });

  const isFiltering = Object.values(filters).some(Boolean);

  return (
    <div className="filters">
      <input
        type="search"
        placeholder="Search by title, exercise or notes"
        value={filters.search}
        onChange={update("search")}
      />

      <select value={filters.exercise} onChange={update("exercise")}>
        <option value="">All exercises</option>
        {exerciseNames.map(([key, name]) => (
          <option key={key} value={key}>
            {name}
          </option>
        ))}
      </select>

      <div className="date-filters">
        <label>
          From
          <input
            type="date"
            value={filters.from}
            max={filters.to || undefined}
            onChange={update("from")}
          />
        </label>
        <label>
          To
          <input
            type="date"
            value={filters.to}
            min={filters.from || undefined}
            onChange={update("to")}
          />
        </label>
      </div>

      {isFiltering && (
        <div>
          <p>
            Showing {shown} of {total} workouts
          </p>
          <button type="button" onClick={onClear}>
            Clear filters
          </button>
        </div>
      )}
    </div>
  );
}

export default WorkoutFilters;