"use client";

import React from "react";
import { EventCategoryArtwork } from "./EventCategoryArtwork";

export const DEFAULT_CATEGORIES = [
  "Worship",
  "Outreach",
  "Media",
  "Cleaning",
  "Kids",
  "Coordinators",
  "Sound",
  "Admin",
] as const;

export type EventCategory =
  | (typeof DEFAULT_CATEGORIES)[number]
  | (string & {});

export interface ServingEvent {
  id: string;
  category: EventCategory;
  title: string;
  description: string;
  date: string;
  spotsFilled: number;
  spotsTotal: number;
  isEnrolled?: boolean;
  creatorId?: string | null;
  isSeeded?: boolean;
}

interface EventCardProps {
  event: ServingEvent;
  onSelect?: (event: ServingEvent) => void;
  onToggleEnroll?: (event: ServingEvent) => Promise<void> | void;
  isEnrolling?: boolean;
  canDelete?: boolean;
  onDelete?: (event: ServingEvent) => Promise<void> | void;
  isDeleting?: boolean;
  artwork?: React.ReactNode;
}

const fallbackCategoryIcon = (
  <svg
    className="w-3.5 h-3.5"
    viewBox="0 0 20 20"
    fill="currentColor"
    aria-hidden="true"
  >
    <path
      fillRule="evenodd"
      d="M17.707 9.293a1 1 0 010 1.414l-7 7a1 1 0 01-1.414 0l-7-7A.997.997 0 012 10V5a3 3 0 013-3h5c.256 0 .512.098.707.293l7 7zM5 6a1 1 0 100-2 1 1 0 000 2z"
      clipRule="evenodd"
    />
  </svg>
);

const categoryIcons: Partial<Record<string, React.ReactNode>> = {
  Worship: (
    <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor">
      <path d="M18 3a1 1 0 00-1.196-.98l-10 2A1 1 0 006 5v9.114A4.369 4.369 0 005 14c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2V7.82l8-1.6v5.894A4.37 4.37 0 0015 12c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2V3z" />
    </svg>
  ),
  Outreach: (
    <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor">
      <path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z" />
    </svg>
  ),
  Media: (
    <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor">
      <path d="M2 6a2 2 0 012-2h6a2 2 0 012 2v8a2 2 0 01-2 2H4a2 2 0 01-2-2V6zm12.553 1.106A1 1 0 0014 8v4a1 1 0 00.553.894l2 1A1 1 0 0018 13V7a1 1 0 00-1.447-.894l-2 1z" />
    </svg>
  ),
  Cleaning: (
    <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor">
      <path d="M5 2a1 1 0 011 1v1h1a1 1 0 010 2H6v1a1 1 0 01-2 0V6H3a1 1 0 010-2h1V3a1 1 0 011-1zm0 10a1 1 0 011 1v1h1a1 1 0 110 2H6v1a1 1 0 11-2 0v-1H3a1 1 0 110-2h1v-1a1 1 0 011-1zM12 2a1 1 0 01.967.744L14.146 7.2 17.5 9.134a1 1 0 010 1.732l-3.354 1.935-1.18 4.455a1 1 0 01-1.933 0L9.854 12.8 6.5 10.866a1 1 0 010-1.732l3.354-1.935 1.18-4.455A1 1 0 0112 2z" />
    </svg>
  ),
  Kids: (
    <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor">
      <path d="M9 4.804A7.968 7.968 0 005.5 4c-1.255 0-2.443.29-3.5.804v10A7.969 7.969 0 015.5 14c1.669 0 3.218.51 4.5 1.385A7.962 7.962 0 0114.5 14c1.255 0 2.443.29 3.5.804v-10A7.968 7.968 0 0014.5 4c-1.255 0-2.443.29-3.5.804V12a1 1 0 11-2 0V4.804z" />
    </svg>
  ),
  Coordinators: (
    <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor">
      <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z" />
      <path
        fillRule="evenodd"
        d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm9.707 5.707a1 1 0 00-1.414-1.414L9 12.586l-1.293-1.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
        clipRule="evenodd"
      />
    </svg>
  ),
  Sound: (
    <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor">
      <path d="M5 4a1 1 0 00-2 0v7.268a2 2 0 000 3.464V16a1 1 0 102 0v-1.268a2 2 0 000-3.464V4zM11 4a1 1 0 10-2 0v1.268a2 2 0 000 3.464V16a1 1 0 102 0V8.732a2 2 0 000-3.464V4zM16 3a1 1 0 011 1v7.268a2 2 0 010 3.464V16a1 1 0 11-2 0v-1.268a2 2 0 010-3.464V4a1 1 0 011-1z" />
    </svg>
  ),
  Admin: (
    <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor">
      <path
        fillRule="evenodd"
        d="M2.166 4.999A11.954 11.954 0 0010 1.944 11.954 11.954 0 0017.834 5c.11.65.166 1.32.166 2.001 0 5.225-3.34 9.67-8 11.317C5.34 16.67 2 12.225 2 7c0-.682.057-1.35.166-2.001zm11.541 3.708a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
        clipRule="evenodd"
      />
    </svg>
  ),
};

export function EventCard({
  event,
  onSelect,
  onToggleEnroll,
  isEnrolling = false,
  canDelete = false,
  onDelete,
  isDeleting = false,
  artwork,
}: EventCardProps) {
  const isEnrolled = Boolean(event.isEnrolled);
  const isFull =
    !isEnrolled && event.spotsTotal > 0 && event.spotsFilled >= event.spotsTotal;
  const buttonDisabled = isEnrolling || isDeleting || isFull;

  return (
    <article
      onClick={() => onSelect?.(event)}
      className="@container group relative flex h-full flex-col justify-between min-h-[168px] rounded-[22px] bg-white border border-[#DCEAE2] p-4 @[340px]:p-5 @[520px]:p-6 @[760px]:p-7 shadow-[0_2px_12px_rgba(21,56,41,0.04)] hover:-translate-y-0.5 hover:shadow-[0_6px_20px_rgba(21,56,41,0.08)] hover:border-[#B5D3C3] transition-all duration-200 overflow-hidden cursor-pointer select-none"
    >
      {/* Right-Side Soft Sage Atmospheric Wash + Responsive Inline Artwork */}
      <div
        className="pointer-events-none absolute inset-y-0 right-0 w-[48%] @[340px]:w-[55%] @[520px]:w-[50%] @[760px]:w-[45%] bg-gradient-to-l from-[#CCE3D7]/80 via-[#E3F1EA]/45 to-transparent transition-all duration-300"
        aria-hidden="true"
      >
        <div className="absolute right-2 @[340px]:right-6 @[520px]:right-7 @[760px]:right-10 bottom-0 h-[92%] max-h-[180px] @[520px]:max-h-[260px] @[760px]:max-h-[300px] w-28 @[340px]:w-40 @[520px]:w-56 @[760px]:w-72 flex items-end justify-center opacity-75 @[340px]:opacity-90 @[520px]:opacity-95 group-hover:scale-105 transition-transform duration-300">
          {artwork ?? <EventCategoryArtwork category={event.category} />}
        </div>
      </div>

      {/* Upper-Right Creator-Only Delete Button */}
      {canDelete && (
        <button
          type="button"
          disabled={isDeleting || isEnrolling}
          aria-label={
            isDeleting ? `Deleting ${event.title}` : `Delete ${event.title}`
          }
          title={isDeleting ? "Deleting..." : "Delete event"}
          onClick={(e) => {
            e.stopPropagation();
            if (!isDeleting && !isEnrolling) {
              void onDelete?.(event);
            }
          }}
          className={`absolute top-3 right-3 @[340px]:top-3.5 @[340px]:right-3.5 @[520px]:top-4 @[520px]:right-4 z-20 w-7 h-7 @[340px]:w-8 @[340px]:h-8 @[760px]:w-9 @[760px]:h-9 rounded-full border flex items-center justify-center shadow-xs transition-all duration-150 active:scale-[0.92] disabled:active:scale-100 ${
            isDeleting
              ? "cursor-wait border-red-200 bg-red-50 text-red-700"
              : "cursor-pointer border-red-200/80 bg-white/90 text-red-600 hover:border-red-600 hover:bg-red-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
          }`}
        >
          {isDeleting ? (
            <svg
              className="h-3.5 w-3.5 animate-spin @[340px]:h-4 @[340px]:w-4"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="9"
                stroke="currentColor"
                strokeWidth="3"
              />
              <path
                className="opacity-90"
                fill="currentColor"
                d="M12 3a9 9 0 019 9h-3a6 6 0 00-6-6V3z"
              />
            </svg>
          ) : (
            <svg
              className="w-3.5 h-3.5 @[340px]:w-4 @[340px]:h-4"
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M4 6h12M8 6V4h4v2M6 6l.8 10a1 1 0 001 .9h4.4a1 1 0 001-.9L14 6" />
            </svg>
          )}
        </button>
      )}

      {/* Top Content: Category Pill */}
      <div className="relative z-10 max-w-[74%] @[340px]:max-w-[68%] @[520px]:max-w-[64%] @[760px]:max-w-[62%]">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#CEE5D9] px-2.5 @[340px]:px-3 @[760px]:px-3.5 py-1 @[760px]:py-1.5 text-[11px] @[340px]:text-xs font-semibold text-[#153829]">
          {categoryIcons[event.category] ?? fallbackCategoryIcon}
          <span>{event.category}</span>
        </span>
      </div>

      {/* Middle Content: Title & Subtitle (vertically balanced when card stretches) */}
      <div className="relative z-10 my-auto py-2 max-w-[74%] @[340px]:max-w-[68%] @[520px]:max-w-[64%] @[760px]:max-w-[62%]">
        <h3 className="text-[16px] @[340px]:text-[19px] @[520px]:text-[22px] @[760px]:text-[26px] font-bold tracking-tight text-[#12261E] leading-snug">
          {event.title}
        </h3>
        <p className="mt-1 @[520px]:mt-1.5 text-xs @[340px]:text-[13px] @[520px]:text-[14px] @[760px]:text-[15px] @[760px]:max-w-xl text-[#4C6B5D] line-clamp-1 @[520px]:line-clamp-2">
          {event.description}
        </p>
      </div>

      {/* Bottom Row: Date + Headcount on Left, Circular Arrow on Right */}
      <div className="relative z-10 mt-3 @[340px]:mt-4 @[520px]:mt-5 flex flex-wrap items-center justify-between gap-2.5 @[340px]:gap-3">
        <div className="flex flex-wrap items-center gap-x-2.5 @[340px]:gap-x-3 @[520px]:gap-x-4 @[760px]:gap-x-3 gap-y-1.5 text-[11px] @[340px]:text-xs @[520px]:text-[13px] font-medium text-[#2A4B3D]">
          {/* Date */}
          <span className="inline-flex items-center gap-1.5 @[760px]:rounded-full @[760px]:border @[760px]:border-[#D4E6DC] @[760px]:bg-[#EBF4EF]/90 @[760px]:px-3 @[760px]:py-1.5">
            <svg
              className="w-3.5 h-3.5 @[340px]:w-4 @[340px]:h-4 shrink-0 text-[#4C7A65]"
              viewBox="0 0 20 20"
              fill="currentColor"
              aria-hidden="true"
            >
              <path
                fillRule="evenodd"
                d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z"
                clipRule="evenodd"
              />
            </svg>
            <span>{event.date}</span>
          </span>

          {/* Subtle Vertical Divider (hidden when narrow or in wide pill layout) */}
          <span
            className="hidden @[340px]:inline-block @[760px]:hidden h-3.5 w-[1px] bg-[#C8DDD2]"
            aria-hidden="true"
          />

          {/* Volunteer Count */}
          <span className="inline-flex items-center gap-1.5 @[760px]:rounded-full @[760px]:border @[760px]:border-[#D4E6DC] @[760px]:bg-[#EBF4EF]/90 @[760px]:px-3 @[760px]:py-1.5">
            <svg
              className="w-3.5 h-3.5 @[340px]:w-4 @[340px]:h-4 shrink-0 text-[#4C7A65]"
              viewBox="0 0 20 20"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z" />
            </svg>
            <span>
              {event.spotsFilled} / {event.spotsTotal}
            </span>
          </span>
        </div>

        {/* Circular Enroll / Unenroll Action Button */}
        <button
          type="button"
          disabled={buttonDisabled}
          aria-pressed={isEnrolled}
          aria-label={
            isEnrolling
              ? `Updating enrollment for ${event.title}`
              : isEnrolled
                ? `Leave ${event.title}`
                : isFull
                  ? `${event.title} is full`
                  : `Enroll in ${event.title}`
          }
          title={
            isEnrolling
              ? "Updating..."
              : isEnrolled
                ? "Enrolled — click to leave"
                : isFull
                  ? "Event is full"
                  : "Enroll in this event"
          }
          onClick={(e) => {
            e.stopPropagation();
            if (!buttonDisabled) {
              void onToggleEnroll?.(event);
            }
          }}
          className={`group/btn shrink-0 w-8 h-8 @[520px]:w-9 @[520px]:h-9 @[760px]:w-10 @[760px]:h-10 rounded-full border flex items-center justify-center shadow-xs transition-all duration-150 active:scale-[0.92] disabled:active:scale-100 ${
            isEnrolling
              ? "cursor-wait border-[#CFE2D8] bg-[#E3F1EA] text-[#153829]"
              : isEnrolled
                ? "cursor-pointer border-[#153829] bg-[#153829] text-white hover:border-red-600 hover:bg-red-600"
                : isFull
                  ? "cursor-not-allowed border-[#D4E6DC] bg-[#EEF5F1] text-[#6A8B7C] opacity-60"
                  : "cursor-pointer border-[#CFE2D8] bg-white/90 text-[#153829] hover:border-[#153829] hover:bg-[#153829] hover:text-white group-hover:border-[#153829] group-hover:bg-[#153829] group-hover:text-white"
          }`}
        >
          {isEnrolling ? (
            <svg
              className="h-4 w-4 animate-spin @[760px]:h-[18px] @[760px]:w-[18px]"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="9"
                stroke="currentColor"
                strokeWidth="3"
              />
              <path
                className="opacity-90"
                fill="currentColor"
                d="M12 3a9 9 0 019 9h-3a6 6 0 00-6-6V3z"
              />
            </svg>
          ) : isEnrolled ? (
            <>
              <svg
                className="w-4 h-4 group-hover/btn:hidden @[760px]:w-[18px] @[760px]:h-[18px]"
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M5 10.5l3.2 3.2L15 7" />
              </svg>
              <svg
                className="hidden w-4 h-4 group-hover/btn:block @[760px]:w-[18px] @[760px]:h-[18px]"
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M6 6l8 8M14 6l-8 8" />
              </svg>
            </>
          ) : (
            <svg
              className="w-4 h-4 @[760px]:w-[18px] @[760px]:h-[18px]"
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M4 10h12M11 5l5 5-5 5" />
            </svg>
          )}
        </button>
      </div>
    </article>
  );
}
