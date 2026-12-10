import { Search } from 'lucide-react';
import type { EventSearchFilters } from '../types/api';
import { inputClass, primaryBtnClass, secondaryBtnClass } from './ui/styles';

interface SearchFilterBarProps {
  filters: EventSearchFilters;
  onChange: (next: EventSearchFilters) => void;
  onSearch: () => void;
  onReset: () => void;
}

const CATEGORIES = ['concert', 'conference', 'sports', 'theatre'];

export function SearchFilterBar({
  filters,
  onChange,
  onSearch,
  onReset,
}: SearchFilterBarProps) {
  function update(field: keyof EventSearchFilters, value: string) {
    onChange({ ...filters, [field]: value });
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onSearch();
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="glass-panel rounded-2xl p-4 sm:p-5 space-y-4"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div>
          <label
            htmlFor="filter-name"
            className="block text-xs font-medium text-stone-600 mb-1"
          >
            Event Name
          </label>
          <input
            id="filter-name"
            type="text"
            value={filters.name}
            onChange={(e) => update('name', e.target.value)}
            placeholder="Search by title..."
            className={inputClass}
          />
        </div>

        <div>
          <label
            htmlFor="filter-venue"
            className="block text-xs font-medium text-stone-600 mb-1"
          >
            Venue
          </label>
          <input
            id="filter-venue"
            type="text"
            value={filters.venue}
            onChange={(e) => update('venue', e.target.value)}
            placeholder="Arena, Theatre, Hall..."
            className={inputClass}
          />
        </div>

        <div>
          <label
            htmlFor="filter-category"
            className="block text-xs font-medium text-stone-600 mb-1"
          >
            Category
          </label>
          <select
            id="filter-category"
            value={filters.category}
            onChange={(e) => update('category', e.target.value)}
            className={inputClass}
          >
            <option value="">All Categories</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat.charAt(0).toUpperCase() + cat.slice(1)}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label
              htmlFor="filter-min-price"
              className="block text-xs font-medium text-stone-600 mb-1"
            >
              Min Price ($)
            </label>
            <input
              id="filter-min-price"
              type="number"
              min="0"
              step="1"
              value={filters.minPrice}
              onChange={(e) => update('minPrice', e.target.value)}
              placeholder="0"
              className={inputClass}
            />
          </div>
          <div>
            <label
              htmlFor="filter-max-price"
              className="block text-xs font-medium text-stone-600 mb-1"
            >
              Max Price ($)
            </label>
            <input
              id="filter-max-price"
              type="number"
              min="0"
              step="1"
              value={filters.maxPrice}
              onChange={(e) => update('maxPrice', e.target.value)}
              placeholder="500"
              className={inputClass}
            />
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pt-1">
        <div className="grid grid-cols-2 gap-3 sm:w-96">
          <div>
            <label
              htmlFor="filter-start-date"
              className="block text-xs font-medium text-stone-600 mb-1"
            >
              From Date
            </label>
            <input
              id="filter-start-date"
              type="date"
              value={filters.startDate}
              onChange={(e) => update('startDate', e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label
              htmlFor="filter-end-date"
              className="block text-xs font-medium text-stone-600 mb-1"
            >
              To Date
            </label>
            <input
              id="filter-end-date"
              type="date"
              value={filters.endDate}
              onChange={(e) => update('endDate', e.target.value)}
              className={inputClass}
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button type="button" onClick={onReset} className={secondaryBtnClass}>
            Reset
          </button>
          <button type="submit" className={primaryBtnClass}>
            <Search className="w-3.5 h-3.5" />
            <span>Filter Events</span>
          </button>
        </div>
      </div>
    </form>
  );
}
