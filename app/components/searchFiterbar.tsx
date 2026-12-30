"use client";

import React, { useMemo } from "react";
import { DEFAULT_CATEGORIES, type EventCategory } from "./eventCardComponent";

export type CategoryFilter = "All" | EventCategory;

function CategoryTabIcon({ category }: { category: CategoryFilter }) {
  switch (category) {
    case "All":
      return (
        <svg viewBox="0 0 16 16" fill="currentColor" className="w-3.5 h-3.5 shrink-0" aria-hidden="true">
          <rect x="2" y="2" width="3.2" height="3.2" rx="0.7" />
          <rect x="6.4" y="2" width="3.2" height="3.2" rx="0.7" />
          <rect x="10.8" y="2" width="3.2" height="3.2" rx="0.7" />
          <rect x="2" y="6.4" width="3.2" height="3.2" rx="0.7" />
          <rect x="6.4" y="6.4" width="3.2" height="3.2" rx="0.7" />
          <rect x="10.8" y="6.4" width="3.2" height="3.2" rx="0.7" />
          <rect x="2" y="10.8" width="3.2" height="3.2" rx="0.7" />
          <rect x="6.4" y="10.8" width="3.2" height="3.2" rx="0.7" />
          <rect x="10.8" y="10.8" width="3.2" height="3.2" rx="0.7" />
        </svg>
      );
    case "Worship":
      return (
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" className="w-3.5 h-3.5 shrink-0" aria-hidden="true">
          <path d="M6 12.5V4l7-1.5V11" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="4.5" cy="12.5" r="1.5" fill="currentColor" />
          <circle cx="11.5" cy="11" r="1.5" fill="currentColor" />
        </svg>
      );
    case "Outreach":
      return (
        <svg viewBox="0 0 16 16" fill="currentColor" className="w-3.5 h-3.5 shrink-0" aria-hidden="true">
          <circle cx="6" cy="5.5" r="2.2" />
          <path d="M2.2 12.8c0-2 1.7-3.4 3.8-3.4s3.8 1.4 3.8 3.4" />
          <circle cx="11.2" cy="6.2" r="1.7" />
          <path d="M10.5 12.8c.2-1.4 1.3-2.5 2.8-2.5.7 0 1.3.2 1.7.6" />
        </svg>
      );
    case "Media":
      return (
        <svg viewBox="0 0 16 16" fill="currentColor" className="w-3.5 h-3.5 shrink-0" aria-hidden="true">
          <rect x="2" y="4.5" width="8.5" height="7" rx="1.5" />
          <path d="M11 6.5L14 4.8v6.4L11 9.5V6.5z" />
        </svg>
      );
    case "Cleaning":
      return (
        <svg viewBox="0 0 16 16" fill="currentColor" className="w-3.5 h-3.5 shrink-0" aria-hidden="true">
          <path d="M8 2l1.2 3.3L12.5 6.5 9.2 7.7 8 11 6.8 7.7 3.5 6.5l3.3-1.2L8 2z" />
          <path d="M12.5 10.5l.6 1.6 1.6.6-1.6.6-.6 1.6-.6-1.6-1.6-.6 1.6-.6.6-1.6z" />
        </svg>
      );
    case "Kids":
      return (
        <svg viewBox="0 0 16 16" fill="currentColor" className="w-3.5 h-3.5 shrink-0" aria-hidden="true">
          <path d="M8 13.7s-5-3.2-5-6.8A3 3 0 0 1 8 4.6a3 3 0 0 1 5 2.3c0 3.6-5 6.8-5 6.8z" />
        </svg>
      );
    case "Coordinators":
      return (
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" className="w-3.5 h-3.5 shrink-0" aria-hidden="true">
          <rect x="3.5" y="2.5" width="9" height="11" rx="1.5" />
          <path d="M6 6h4M6 9h4M6 12h2.5" strokeLinecap="round" />
        </svg>
      );
    case "Sound":
      return (
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.7" className="w-3.5 h-3.5 shrink-0" aria-hidden="true">
          <path d="M3 6v4M6 3.5v9M9 5v6M12 2.5v11M14.5 6.5v3" strokeLinecap="round" />
        </svg>
      );
    case "Admin":
      return (
        <svg viewBox="0 0 16 16" fill="currentColor" className="w-3.5 h-3.5 shrink-0" aria-hidden="true">
          <path d="M8 2L13 4v4.2c0 3.1-2.1 5.8-5 6.8-2.9-1-5-3.7-5-6.8V4l5-2z" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 16 16" fill="currentColor" className="w-3.5 h-3.5 shrink-0" aria-hidden="true">
          <path
            fillRule="evenodd"
            d="M14.166 7.434a.8.8 0 010 1.132l-5.6 5.6a.8.8 0 01-1.132 0l-5.6-5.6A.8.8 0 011.6 8V4a2.4 2.4 0 012.4-2.4h4a.8.8 0 01.566.234l5.6 5.6zM4.8 4.8a.8.8 0 100-1.6.8.8 0 000 1.6z"
            clipRule="evenodd"
          />
        </svg>
      );
  }
}

interface SearchFilterBarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  selectedCategory: CategoryFilter;
  onCategoryChange: (category: CategoryFilter) => void;
  categories?: string[];
  onToggleFilterDrawer?: () => void;
}

export function SearchFilterBar({
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  categories,
  onToggleFilterDrawer,
}: SearchFilterBarProps) {
  const filterTabs = useMemo<CategoryFilter[]>(() => {
    const source =
      categories && categories.length > 0 ? categories : DEFAULT_CATEGORIES;
    const seen = new Set<string>(["all"]);
    const tabs: CategoryFilter[] = ["All"];
    for (const raw of source) {
      const trimmed = raw.trim();
      if (!trimmed) continue;
      const key = trimmed.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      tabs.push(trimmed);
    }
    return tabs;
  }, [categories]);
  return (
    <div className="w-full flex flex-wrap lg:flex-nowrap items-center justify-between gap-3">
      {/* Left: Pill Search Input */}
      <div className="relative w-full lg:w-[320px] xl:w-[360px] shrink-0">
        <svg
          viewBox="0 0 20 20"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#4A7562]"
          aria-hidden="true"
        >
          <circle cx="9" cy="9" r="6" stroke="currentColor" strokeWidth="1.8" />
          <path d="M13.5 13.5L17 17" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>

        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search events..."
          aria-label="Search serving opportunities"
          className="w-full h-11 rounded-full bg-white/95 border border-[#DCECE4] pl-11 pr-9 text-sm text-[#153829] placeholder:text-[#668B7A] shadow-[0_2px_10px_rgba(21,56,41,0.04)] focus:outline-none focus:border-[#2E6B4F] focus:ring-2 focus:ring-[#2E6B4F]/15 transition"
        />

        {searchQuery.trim().length > 0 && (
          <button
            type="button"
            onClick={() => onSearchChange("")}
            aria-label="Clear search"
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full w-5 h-5 flex items-center justify-center text-xs text-[#4A8A6C] hover:bg-[#E3F1EA] hover:text-[#153829] transition cursor-pointer"
          >
            ×
          </button>
        )}
      </div>

      {/* Center: Scrollable Category Pill Tabs with Icons */}
      <div
        role="tablist"
        aria-label="Filter by serving category"
        className="flex-1 min-w-0 flex items-center gap-2 overflow-x-auto py-1 no-scrollbar"
      >
        {filterTabs.map((category) => {
          const isActive = selectedCategory === category;

          return (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onCategoryChange(category)}
              className={`shrink-0 h-10 inline-flex items-center gap-2 rounded-full px-4 text-xs font-medium transition active:scale-[0.96] cursor-pointer ${
                isActive
                  ? "bg-[#153829] text-white shadow-[0_3px_12px_rgba(21,56,41,0.22)] ring-2 ring-[#CCE3D7]/70"
                  : "bg-white/95 text-[#1B4332] border border-[#DCECE4] shadow-[0_2px_8px_rgba(21,56,41,0.03)] hover:bg-[#E8F4EE] hover:border-[#C2DDD0]"
              }`}
            >
              <CategoryTabIcon category={category} />
              <span>{category}</span>
            </button>
          );
        })}
      </div>

      {/* Right: Circular Filter Settings Button */}
      <button
        type="button"
        onClick={onToggleFilterDrawer}
        aria-label="Filter options"
        className="shrink-0 h-11 w-11 rounded-full bg-white/95 border border-[#DCECE4] text-[#153829] flex items-center justify-center shadow-[0_2px_10px_rgba(21,56,41,0.04)] hover:bg-[#E8F4EE] hover:border-[#C2DDD0] transition active:scale-[0.96] cursor-pointer"
      >
        <svg
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          className="w-4 h-4"
          aria-hidden="true"
        >
          <path d="M4 6h12M4 10h12M4 14h12" />
          <circle cx="7" cy="6" r="1.5" fill="currentColor" />
          <circle cx="13" cy="10" r="1.5" fill="currentColor" />
          <circle cx="9" cy="14" r="1.5" fill="currentColor" />
        </svg>
      </button>
    </div>
  );
}