"use client";

import { Plus } from "lucide-react";
import { AddEventCardArtwork } from "./EventCategoryArtwork";

interface AddEventCardProps {
  onOpenCreateModal?: () => void;
  className?: string;
}

export function AddEventCard({
  onOpenCreateModal,
  className = "",
}: AddEventCardProps) {
  return (
    <div className={`animate-fade-up [animation-delay:120ms] ${className}`}>
      <article className="group relative flex aspect-[3/4] w-full flex-col items-center overflow-hidden rounded-[24px] border border-[#DCEAE2]/60 border-t-white/85 bg-gradient-to-b from-[#f4faf6]/75 via-[#eef6f1]/90 to-[#e3f0e8] shadow-[0_14px_32px_-10px_rgba(21,56,41,0.12),inset_0_1px_0_rgba(255,255,255,0.85)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_38px_-10px_rgba(21,56,41,0.16),inset_0_1px_0_rgba(255,255,255,0.95)] md:max-h-[480px] xl:max-h-none">
      {/* Full-bleed blended portrait artwork with soft upper edge fade */}
      <AddEventCardArtwork className="absolute inset-0 transition-transform duration-500 group-hover:scale-[1.02]" />

      {/* Delicate upper-edge sheen so the top border melts into the page canvas */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-[#f6fcf8]/80 via-[#f4faf6]/30 to-transparent"
        aria-hidden="true"
      />

      {/* Centered motivational heading and ribbon-knot flourish in the open sky */}
      <div className="relative z-10 mt-[19%] px-6 text-center">
        <h3 className="text-[clamp(22px,1.9vw,27px)] font-medium italic leading-[1.28] tracking-[-0.01em] text-[#123d30]">
          Serve with joy,
          <br />
          make a difference.
        </h3>

        <svg
          viewBox="0 0 90 14"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="mx-auto mt-4 h-3.5 w-24 opacity-60"
          aria-hidden="true"
        >
          <path
            d="M8 7H37C39.5 7 40.5 4.2 42.5 4.5C44.5 4.8 42.5 9.5 45 9.5C47.5 9.5 48.5 7 51 7H82"
            stroke="#1f3c2e"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      {/* Bottom-centered transparent dynamic button */}
      <div className="relative z-10 mt-auto pb-5">
        <button
          type="button"
          onClick={onOpenCreateModal}
          className="group/btn inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/40 bg-white/15 px-5 py-2.5 text-sm font-medium tracking-wide text-white shadow-[0_4px_14px_rgba(10,36,26,0.18)] backdrop-blur-md transition-all duration-300 hover:scale-[1.03] hover:border-white/70 hover:bg-white/25 hover:shadow-[0_6px_20px_rgba(10,36,26,0.28)] focus:outline-none focus:ring-2 focus:ring-white/60 active:scale-[0.98]"
        >
          <Plus
            className="h-4 w-4 shrink-0 transition-transform duration-300 group-hover/btn:rotate-90"
            strokeWidth={2.2}
            aria-hidden="true"
          />
          <span>New Event</span>
        </button>
      </div>
      </article>
    </div>
  );
}
