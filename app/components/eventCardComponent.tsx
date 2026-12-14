"use client";

import React from "react";
import { EventCategoryArtwork } from "./EventCategoryArtwork";

export type EventCategory =
  | "Worship"
  | "Outreach"
  | "Media"
  | "Cleaning"
  | "Kids"
  | "Coordinators"
  | "Admin"
  | "Sound";

export interface ServingEvent {
  id: string;
  category: EventCategory;
  title: string;
  description: string;
  date: string;
  spotsFilled: number;
  spotsTotal: number;
}

interface EventCardProps {
  event: ServingEvent;
  onSelect?: (event: ServingEvent) => void;
  artwork?: React.ReactNode;
}

const categoryIcons: Record<EventCategory, React.ReactNode> = {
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

export function EventCard({ event, onSelect, artwork }: EventCardProps) {
  return (
    <article
      onClick={() => onSelect?.(event)}
      className="group relative flex flex-col justify-between min-h-[168px] rounded-[22px] bg-white border border-[#DCEAE2] p-5 shadow-[0_2px_12px_rgba(21,56,41,0.04)] hover:shadow-[0_6px_20px_rgba(21,56,41,0.08)] hover:border-[#B5D3C3] transition-all duration-200 overflow-hidden cursor-pointer select-none"
    >
      {/* Right-Side Soft Sage Atmospheric Wash + Swappable Inline Artwork */}
      <div
        className="pointer-events-none absolute inset-y-0 right-0 w-[55%] bg-gradient-to-l from-[#CCE3D7]/80 via-[#E3F1EA]/45 to-transparent"
        aria-hidden="true"
      >
        <div className="absolute right-6 bottom-0 h-[92%] w-40 flex items-end justify-center opacity-90 group-hover:scale-105 transition-transform duration-300">
          {artwork ?? <EventCategoryArtwork category={event.category} />}
        </div>
      </div>

      {/* Left Content Stack */}
      <div className="relative z-10 max-w-[68%]">
        {/* Category Pill */}
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#CEE5D9] px-3 py-1 text-xs font-semibold text-[#153829]">
          {categoryIcons[event.category]}
          <span>{event.category}</span>
        </span>

        {/* Title & Subtitle */}
        <h3 className="mt-3 text-[19px] font-bold tracking-tight text-[#12261E] leading-snug">
          {event.title}
        </h3>
        <p className="mt-1 text-xs sm:text-[13px] text-[#4C6B5D] line-clamp-1">
          {event.description}
        </p>
      </div>

      {/* Bottom Row: Date + Headcount on Left, Circular Arrow on Right */}
      <div className="relative z-10 mt-5 flex items-center justify-between">
        <div className="flex items-center gap-3 text-xs font-medium text-[#2A4B3D]">
          {/* Date */}
          <span className="inline-flex items-center gap-1.5">
            <svg
              className="w-4 h-4 text-[#4C7A65]"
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

          {/* Subtle Vertical Divider */}
          <span className="h-3.5 w-[1px] bg-[#C8DDD2]" aria-hidden="true" />

          {/* Volunteer Count */}
          <span className="inline-flex items-center gap-1.5">
            <svg
              className="w-4 h-4 text-[#4C7A65]"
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

        {/* Circular Arrow Action Button */}
        <button
          type="button"
          aria-label={`View ${event.title}`}
          className="w-8 h-8 rounded-full bg-white/90 border border-[#CFE2D8] flex items-center justify-center text-[#153829] shadow-xs group-hover:bg-[#153829] group-hover:text-white group-hover:border-[#153829] transition-colors"
        >
          <svg
            className="w-4 h-4"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M4 10h12M11 5l5 5-5 5" />
          </svg>
        </button>
      </div>
    </article>
  );
}
