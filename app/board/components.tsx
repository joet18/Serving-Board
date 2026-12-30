import React from "react";

interface ServingBoardLogoProps {
  /** Show the "Serving Board" text below the icon */
  showText?: boolean;
  /** Optional wrapper className for custom sizing or spacing */
  className?: string;
  /** Color variant depending on background (dark forest sidebar vs. light card) */
  variant?: "light" | "dark";
  /** Width of the SVG icon */
  width?: number;
  /** Height of the SVG icon */
  height?: number;
}
interface NavTabItemProps {
  label: string;
  icon: React.ReactNode;
  active?: boolean;
  showLabel?: boolean;
  badgeCount?: number;
  onClick?: () => void;
}
interface SidebarLeafFooterProps {
  issidebaropen: boolean;
}

export function ServingBoardLogo({
  showText = true,
  className = "",
  variant = "light",
  width = 44,
  height = 42,
}: ServingBoardLogoProps) {
  const isLight = variant === "light";

  // Colors matched to UI palette
  const crossColor = isLight ? "#FFFFFF" : "#153829";
  const hillPrimary = isLight ? "#E2ECE7" : "#2D6A4F";
  const hillSecondary = isLight ? "#A3C4B5" : "#74A892";
  const textColor = isLight ? "text-white" : "text-[#153829]";

  return (
    <div
      className={`inline-flex flex-col items-center select-none ${className}`}
      aria-label="Serving Board"
    >
      {/* Emblem: Cross standing over stylized rolling hills/leaves */}
      <svg
        width={width}
        height={height}
        viewBox="0 0 64 60"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
      >
        {/* Cross Vertical Beam */}
        <rect x="29.5" y="6" width="5" height="32" rx="1.5" fill={crossColor} />
        {/* Cross Horizontal Beam */}
        <rect
          x="20"
          y="15.5"
          width="24"
          height="4.8"
          rx="1.5"
          fill={crossColor}
        />

        {/* Back/Right Leafy Hill */}
        <path
          d="M31 44C37.5 36.5 47.5 34.5 56 38.5C49.5 43.5 41.5 45.5 31 44Z"
          fill={hillSecondary}
        />

        {/* Front/Left Sweeping Hill */}
        <path
          d="M8 44.5C17.5 34.5 34.5 34.5 49 44.5C36.5 42.5 22 43 8 44.5Z"
          fill={hillPrimary}
        />

        {/* Subtle Base Accent Curve */}
        <path
          d="M15 49C26.5 45.5 38.5 46 49 49.5C38.5 48.2 26.5 48 15 49Z"
          fill={hillSecondary}
          opacity="0.85"
        />
      </svg>

      {/* Stacked Brand Name */}
      {showText && (
        <div
          className={`mt-1.5 flex flex-col items-center text-center leading-[1.15] tracking-tight font-semibold text-[15px] ${textColor}`}
        >
          <span>Serving</span>
          <span>Board</span>
        </div>
      )}
    </div>
  );
}
export function NavTabItem({
  label,
  icon,
  active = false,
  showLabel = true,
  badgeCount,
  onClick,
}: NavTabItemProps) {
  return (
    <button
      type="button"
      title={!showLabel ? label : undefined}
      onClick={onClick}
      className={`w-full flex items-center rounded-full text-sm font-medium transition-all duration-200 ${
        showLabel ? "justify-between px-4 py-2.5" : "justify-center p-2.5"
      } ${
        active
          ? "bg-gradient-to-tr from-[#A5DEC0]/25 via-[#A5DEC0]/10 to-transparent text-white shadow-md ring-1 ring-white/20"
          : "text-white/75 hover:bg-gradient-to-tr hover:from-[#A5DEC0]/25 hover:via-[#A5DEC0]/10 hover:to-transparent hover:text-white"
      }`}
    >
      <span className="flex items-center gap-1">
        <span className="shrink-0 flex items-center justify-center">
          {icon}
        </span>
        {showLabel && <span>{label}</span>}
      </span>

      {showLabel && typeof badgeCount === "number" && badgeCount > 0 && (
        <span className="px-2 py-0.5 text-xs rounded-full bg-[#68A387] text-[#102A1E] font-semibold">
          {badgeCount}
        </span>
      )}
    </button>
  );
}

export function SidebarLeafFooter({ issidebaropen }: SidebarLeafFooterProps) {
  return (
    <>
      {issidebaropen ? (
        /* EXPANDED VERSION */
        <div className="relative mt-auto w-full pt-36 pb-6 px-3 text-center select-none overflow-hidden">
          <svg
            viewBox="0 0 220 260"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="pointer-events-none absolute inset-0 w-full h-full object-cover"
            preserveAspectRatio="xMidYMax slice"
            aria-hidden="true"
          >
            <defs>
              {/* Dark footer gradient */}
              <linearGradient id="footerGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#164E3B" stopOpacity="0" />
                <stop offset="45%" stopColor="#123B2C" stopOpacity="0.65" />
                <stop offset="100%" stopColor="#0B2D20" stopOpacity="1" />
              </linearGradient>

              {/* Leaf gradients */}
              <linearGradient
                id="leafTop"
                x1="95"
                y1="115"
                x2="188"
                y2="38"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor="#4C8C6D" stopOpacity="0.55" />
                <stop offset="100%" stopColor="#8CC9AA" stopOpacity="0.45" />
              </linearGradient>

              <linearGradient
                id="leafBottom"
                x1="100"
                y1="118"
                x2="188"
                y2="38"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor="#77BA98" stopOpacity="0.7" />
                <stop offset="100%" stopColor="#A5DEC0" stopOpacity="0.5" />
              </linearGradient>

              <radialGradient
                id="leafAmbient"
                cx="148"
                cy="78"
                r="82"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor="#A5DEC0" stopOpacity="0.16" />
                <stop offset="100%" stopColor="#164E3B" stopOpacity="0" />
              </radialGradient>

              <linearGradient
                id="midHill"
                x1="0"
                y1="130"
                x2="0"
                y2="260"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor="#2A6549" stopOpacity="0.48" />
                <stop offset="100%" stopColor="#123B2C" stopOpacity="0.88" />
              </linearGradient>
            </defs>

            {/* Background gradient */}
            <rect width="220" height="260" fill="url(#footerGradient)" />
            <rect width="220" height="260" fill="url(#leafAmbient)" />

            {/* Leaf */}
            <path
              d="M95 116C98 72 136 45 188 38C158 66 126 92 95 116Z"
              fill="url(#leafTop)"
            />

            <path
              d="M95 116C136 120 174 92 188 38C158 66 126 92 95 116Z"
              fill="url(#leafBottom)"
            />

            {/* Leaf vein */}
            <path
              d="M95 116C127 90 157 65 186 40"
              stroke="#194230"
              strokeWidth="2.2"
              strokeLinecap="round"
              opacity="0.55"
            />

            <path
              d="M-10 132C55 122 140 136 230 162V260H-10V132Z"
              fill="url(#midHill)"
            />

            <path
              d="M-10 156C65 128 150 124 230 144V260H-10V156Z"
              fill="#377356"
              opacity="0.35"
            />

            <path
              d="M-10 174C45 130 145 124 230 156V260H-10V174Z"
              fill="#164E3B"
            />
          </svg>

          {/* Quote Text */}
          <p className="relative z-10 text-[13px] leading-[1.45] text-white/85 italic font-normal tracking-wide">
            Serve with joy,
            <br />
            make a difference.
          </p>

          {/* Ribbon-Knot Flourish */}
          <svg
            viewBox="0 0 90 14"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="relative z-10 mx-auto mt-2.5 w-20 h-3 opacity-75"
            aria-hidden="true"
          >
            <path
              d="M8 7H37C39.5 7 40.5 4.2 42.5 4.5C44.5 4.8 42.5 9.5 45 9.5C47.5 9.5 48.5 7 51 7H82"
              stroke="#89C4A7"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      ) : (
        /* COLLAPSED VERSION */
        <div className="absolute top-[75%] left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none">
          <svg
            viewBox="85 30 115 100"
            width="48"
            height="48"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <path
              d="M95 116C98 72 136 45 188 38C158 66 126 92 95 116Z"
              fill="#77BA98"
            />

            <path
              d="M95 116C136 120 174 92 188 38C158 66 126 92 95 116Z"
              fill="#A5DEC0"
            />

            <path
              d="M95 116C127 90 157 65 186 40"
              stroke="#e2f3ec"
              strokeWidth="2.2"
              strokeLinecap="round"
              opacity="0.7"
            />
          </svg>
        </div>
      )}
    </>
  );
}
