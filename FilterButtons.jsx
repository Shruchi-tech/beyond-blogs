import React from 'react';

const FilterButtons = ({ currentFilter, onFilterChange }) => {
  const filters = [
    { key: 'all', label: 'All Articles' },
    { key: 'original', label: 'Original' },
    { key: 'updated', label: 'Updated' }
  ];

  return (
    <div className="filter-buttons">
      {filters.map(filter => (
        <button
          key={filter.key}
          className={`filter-btn ${currentFilter === filter.key ? 'active' : ''}`}
          onClick={() => onFilterChange(filter.key)}
          data-filter={filter.key}
        >
          {filter.label}
        </button>
      ))}
    </div>
  );
};

export default FilterButtons;