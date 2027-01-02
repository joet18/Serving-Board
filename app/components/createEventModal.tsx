"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { X, Calendar, Users, Sparkles } from "lucide-react";
import { DEFAULT_CATEGORIES, type EventCategory } from "./eventCardComponent";

export interface CreateEventPayload {
  title: string;
  category: EventCategory;
  description: string;
  date: string;
  spotsTotal: number;
}

const NEW_CATEGORY_VALUE = "__new__";
const CUSTOM_CATEGORY_REGEX = /^[a-zA-Z0-9][a-zA-Z0-9\s&/-]{0,31}$/;

interface CreateEventModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (payload: CreateEventPayload) => Promise<void> | void;
  categories?: string[];
}

export function CreateEventModal({
  isOpen,
  onClose,
  onSubmit,
  categories,
}: CreateEventModalProps) {
  const availableCategories = useMemo<string[]>(() => {
    const source =
      categories && categories.length > 0 ? categories : DEFAULT_CATEGORIES;
    const seen = new Set<string>(["all", NEW_CATEGORY_VALUE]);
    const list: string[] = [];
    for (const raw of source) {
      const trimmed = raw.trim();
      if (!trimmed) continue;
      const key = trimmed.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      list.push(trimmed);
    }
    return list.length > 0 ? list : [...DEFAULT_CATEGORIES];
  }, [categories]);

  const defaultCategory = availableCategories.includes("Outreach")
    ? "Outreach"
    : availableCategories[0];

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<string>(defaultCategory);
  const [customCategory, setCustomCategory] = useState("");
  const [customCategoryError, setCustomCategoryError] = useState<string | null>(
    null,
  );
  const [description, setDescription] = useState("");
  const [date, setDate] = useState("");
  const [spotsTotal, setSpotsTotal] = useState("12");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [prevIsOpen, setPrevIsOpen] = useState(isOpen);
  const isSubmittingRef = useRef(false);
  const onCloseRef = useRef(onClose);

  if (prevIsOpen !== isOpen) {
    setPrevIsOpen(isOpen);
    setError(null);
    setCustomCategory("");
    setCustomCategoryError(null);
    if (isOpen && category === NEW_CATEGORY_VALUE) {
      setCategory(defaultCategory);
    }
  }

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isSubmittingRef.current) {
        onCloseRef.current();
      }
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  if (!isOpen) return null;

  async function handleFormSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (isSubmittingRef.current) return;
    setError(null);
    setCustomCategoryError(null);

    const isCustomCategory = category === NEW_CATEGORY_VALUE;
    const resolvedCategory = isCustomCategory
      ? customCategory.trim()
      : category;

    if (isCustomCategory && !CUSTOM_CATEGORY_REGEX.test(resolvedCategory)) {
      setCustomCategoryError(
        "Enter a category name (1-32 characters: letters, numbers, spaces, &, /, or -).",
      );
      return;
    }

    const trimmedSpots = spotsTotal.trim();
    const parsedSpots =
      trimmedSpots === "" ? Number.NaN : Number(trimmedSpots);

    if (
      !title.trim() ||
      !date.trim() ||
      !Number.isInteger(parsedSpots) ||
      parsedSpots < 1 ||
      parsedSpots > 500
    ) {
      setError(
        "Please provide a title, date, and a whole number of volunteer spots between 1 and 500."
      );
      return;
    }

    try {
      isSubmittingRef.current = true;
      setIsSubmitting(true);
      await onSubmit({
        title: title.trim(),
        category: resolvedCategory,
        description: description.trim(),
        date,
        spotsTotal: parsedSpots,
      });
      setTitle("");
      setCategory(defaultCategory);
      setCustomCategory("");
      setCustomCategoryError(null);
      setDescription("");
      setDate("");
      setSpotsTotal("12");
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create event.");
    } finally {
      isSubmittingRef.current = false;
      setIsSubmitting(false);
    }
  }

  const isCustomCategory = category === NEW_CATEGORY_VALUE;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-event-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close create event modal"
        disabled={isSubmitting}
        onClick={() => {
          if (!isSubmittingRef.current) onCloseRef.current();
        }}
        className="animate-fade-in fixed inset-0 bg-[#0d241a]/45 backdrop-blur-xs cursor-pointer disabled:cursor-default"
      />

      {/* Overlaying Card */}
      <div className="animate-modal-pop relative z-10 w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-3xl border border-[#CCE3D7] bg-[#F2F8F5] p-6 text-[#153829] shadow-[0_24px_60px_rgba(13,36,26,0.28)]">
        <div className="flex items-start justify-between gap-4 border-b border-[#DCECE4] pb-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E3F1EA] px-3 py-1 text-xs font-medium text-[#153829]">
              <Sparkles className="h-3.5 w-3.5" />
              New Serving Opportunity
            </span>
            <h2 id="create-event-title" className="mt-2 text-xl font-semibold">
              Create an Event
            </h2>
            <p className="text-xs text-[#4A7562]">
              Published events are stored in PostgreSQL and linked to your
              account.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close"
            className="rounded-full p-2 text-[#3A6351] hover:bg-[#E3F1EA] hover:text-[#153829] transition cursor-pointer disabled:opacity-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleFormSubmit} className="mt-5 space-y-4">
          {error && (
            <div
              role="alert"
              className="rounded-2xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-800"
            >
              {error}
            </div>
          )}

          <div>
            <label
              htmlFor="create-event-title-input"
              className="block text-xs font-medium text-[#153829] mb-1.5"
            >
              Event Title
            </label>
            <input
              id="create-event-title-input"
              type="text"
              maxLength={160}
              required
              disabled={isSubmitting}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Sunday Hospitality Setup"
              className="w-full rounded-2xl border border-[#CCE3D7] bg-white px-3.5 py-2.5 text-sm text-[#153829] focus:border-[#153829] focus:outline-none focus:ring-2 focus:ring-[#153829]/15 disabled:cursor-not-allowed disabled:opacity-60"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="create-event-category"
                className="block text-xs font-medium text-[#153829] mb-1.5"
              >
                Category
              </label>
              <select
                id="create-event-category"
                disabled={isSubmitting}
                value={category}
                onChange={(e) => {
                  const next = e.target.value;
                  setCategory(next);
                  if (next !== NEW_CATEGORY_VALUE) {
                    setCustomCategoryError(null);
                  }
                }}
                className="w-full rounded-2xl border border-[#CCE3D7] bg-white px-3.5 py-2.5 text-sm text-[#153829] focus:border-[#153829] focus:outline-none focus:ring-2 focus:ring-[#153829]/15 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {availableCategories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
                <option value={NEW_CATEGORY_VALUE}>+ New category...</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="create-event-date"
                className="block text-xs font-medium text-[#153829] mb-1.5"
              >
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" />
                  Date
                </span>
              </label>
              <input
                id="create-event-date"
                type="date"
                required
                disabled={isSubmitting}
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-2xl border border-[#CCE3D7] bg-white px-3.5 py-2.5 text-sm text-[#153829] focus:border-[#153829] focus:outline-none focus:ring-2 focus:ring-[#153829]/15 disabled:cursor-not-allowed disabled:opacity-60"
              />
            </div>
          </div>

          <div
            aria-hidden={!isCustomCategory}
            className={`grid transition-all duration-200 ease-out ${
              isCustomCategory
                ? "grid-rows-[1fr] opacity-100"
                : "grid-rows-[0fr] opacity-0 pointer-events-none"
            }`}
          >
            <div className="overflow-hidden">
              <div className="rounded-2xl border border-[#CCE3D7] bg-[#E8F4EE]/60 p-3">
                <label
                  htmlFor="create-event-custom-category"
                  className="block text-xs font-medium text-[#153829] mb-1.5"
                >
                  New Category Name
                </label>
                <input
                  id="create-event-custom-category"
                  type="text"
                  maxLength={32}
                  required={isCustomCategory}
                  disabled={isSubmitting || !isCustomCategory}
                  tabIndex={isCustomCategory ? 0 : -1}
                  aria-invalid={Boolean(customCategoryError)}
                  aria-describedby={
                    customCategoryError
                      ? "create-event-custom-category-error"
                      : undefined
                  }
                  value={customCategory}
                  onChange={(e) => {
                    const value = e.target.value;
                    setCustomCategory(value);
                    if (
                      customCategoryError &&
                      CUSTOM_CATEGORY_REGEX.test(value.trim())
                    ) {
                      setCustomCategoryError(null);
                    }
                  }}
                  placeholder="e.g., Hospitality, Youth Group"
                  className={`w-full rounded-2xl border bg-white px-3.5 py-2.5 text-sm text-[#153829] focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:opacity-60 ${
                    customCategoryError
                      ? "border-red-300 focus:border-red-500 focus:ring-red-200"
                      : "border-[#CCE3D7] focus:border-[#153829] focus:ring-[#153829]/15"
                  }`}
                />
                {customCategoryError && (
                  <p
                    id="create-event-custom-category-error"
                    role="alert"
                    className="mt-1.5 text-xs font-medium text-red-700"
                  >
                    {customCategoryError}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div>
            <label
              htmlFor="create-event-spots"
              className="block text-xs font-medium text-[#153829] mb-1.5"
            >
              <span className="inline-flex items-center gap-1">
                <Users className="h-3.5 w-3.5" />
                Total Spots Needed
              </span>
            </label>
            <input
              id="create-event-spots"
              type="number"
              min={1}
              max={500}
              step={1}
              required
              disabled={isSubmitting}
              value={spotsTotal}
              onChange={(e) => setSpotsTotal(e.target.value)}
              className="w-full rounded-2xl border border-[#CCE3D7] bg-white px-3.5 py-2.5 text-sm text-[#153829] focus:border-[#153829] focus:outline-none focus:ring-2 focus:ring-[#153829]/15 disabled:cursor-not-allowed disabled:opacity-60"
            />
          </div>

          <div>
            <label
              htmlFor="create-event-description"
              className="block text-xs font-medium text-[#153829] mb-1.5"
            >
              Description
            </label>
            <textarea
              id="create-event-description"
              rows={3}
              maxLength={2000}
              disabled={isSubmitting}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What should volunteers expect, bring, or prepare for?"
              className="w-full rounded-2xl border border-[#CCE3D7] bg-white px-3.5 py-2.5 text-sm text-[#153829] focus:border-[#153829] focus:outline-none focus:ring-2 focus:ring-[#153829]/15 resize-none disabled:cursor-not-allowed disabled:opacity-60"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded-full border border-[#CCE3D7] bg-white px-4 py-2 text-xs font-medium text-[#153829] hover:bg-[#E3F1EA] transition cursor-pointer disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-full bg-[#153829] px-5 py-2 text-xs font-medium text-white hover:bg-[#1e4d39] transition cursor-pointer disabled:opacity-60"
            >
              {isSubmitting ? "Publishing..." : "Publish Event"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
