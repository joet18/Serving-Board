"use client";

import React from "react";

export function HeaderChurchBackdrop() {
  return (
    <div
      className="pointer-events-none relative flex-1 min-w-0 max-w-[820px] h-[clamp(180px,23vw,330px)] overflow-hidden select-none"
      aria-hidden="true"
    >
      {/* Painted Church Landscape with Seamless Left & Bottom Fade */}
      <div
        className="w-full h-full"
        style={{
          WebkitMaskImage:
            "linear-gradient(to right, transparent 28%, black 68%, black 100%), linear-gradient(to top, transparent 0%, black 35%, black 100%)",
          WebkitMaskComposite: "source-in",
          maskImage:
            "linear-gradient(to right, transparent 28%, black 68%, black 100%), linear-gradient(to top, transparent 0%, black 35%, black 100%)",
          maskComposite: "intersect",
        }}
      >
        <img
          src="/images/church-header.jpg"
          alt=""
          className="w-full h-full object-contain object-right-top opacity-95"
        />
      </div>

      {/* Gentle Floating Leaves Layer */}
      <svg
        viewBox="0 0 36 24"
        className="w-6 h-4 text-[#5A9E72]/75 animate-leaf-slow absolute top-8 left-[36%]"
        fill="currentColor"
      >
        <path d="M2 18C8 5 22 2 34 6C26 16 14 21 2 18Z" />
      </svg>

      <svg
        viewBox="0 0 36 24"
        className="w-5 h-3.5 text-[#76B58B]/75 animate-leaf-delayed absolute top-20 left-[48%]"
        fill="currentColor"
      >
        <path d="M2 6C14 2 28 7 34 19C20 20 8 15 2 6Z" />
      </svg>
    </div>
  );
}