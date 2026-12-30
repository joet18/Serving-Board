import React from "react";
import type { EventCategory } from "./eventCardComponent";

function BlendedEventImage({ src }: { src: string }) {
  return (
    <div
      className="relative w-full h-full overflow-hidden"
      style={{
        WebkitMaskImage:
          "linear-gradient(to right, transparent 0%, black 32%, black 95%, transparent 100%), linear-gradient(to bottom, transparent 0%, black 15%, black 88%, transparent 100%)",
        WebkitMaskComposite: "source-in",
        maskImage:
          "linear-gradient(to right, transparent 0%, black 32%, black 95%, transparent 100%), linear-gradient(to bottom, transparent 0%, black 15%, black 88%, transparent 100%)",
        maskComposite: "intersect",
      }}
    >
      <img
        src={src}
        alt=""
        aria-hidden="true"
        className="w-full h-full object-cover object-center mix-blend-multiply opacity-90 select-none"
      />
    </div>
  );
}

const artworkByCategory: Partial<Record<EventCategory, React.ReactNode>> = {
  Worship: <BlendedEventImage src="/images/musicServe.jpeg" />,

  Outreach: (
    <svg
      viewBox="0 0 160 150"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-full object-contain"
    >
      <defs>
        <linearGradient
          id="outreachGrad"
          x1="80"
          y1="30"
          x2="80"
          y2="145"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#3B7A5D" stopOpacity="0.88" />
          <stop offset="100%" stopColor="#8CC2A6" stopOpacity="0.25" />
        </linearGradient>
      </defs>
      <path
        d="M80 86C80 86 52 67 52 48C52 38 60 30 69 30C74.5 30 78.5 33 80 37C81.5 33 85.5 30 91 30C100 30 108 38 108 48C108 67 80 86 80 86Z"
        fill="url(#outreachGrad)"
      />
      <path
        d="M28 58C25 58 23 61 24 65L33 98C37 113 50 123 66 125L76 126V116L65 113C55 111 47 103 44 93L36 63C35 60 31.5 58 28 58Z"
        fill="url(#outreachGrad)"
      />
      <path
        d="M132 58C135 58 137 61 136 65L127 98C123 113 110 123 94 125L84 126V116L95 113C105 111 113 103 116 93L124 63C125 60 128.5 58 132 58Z"
        fill="url(#outreachGrad)"
      />
    </svg>
  ),

  Media: (
    <svg
      viewBox="0 0 160 150"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-full object-contain"
    >
      <defs>
        <linearGradient
          id="mediaGrad"
          x1="80"
          y1="30"
          x2="80"
          y2="145"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#2F6D51" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#8CC2A6" stopOpacity="0.3" />
        </linearGradient>
      </defs>
      <rect
        x="64"
        y="42"
        width="38"
        height="6"
        rx="3"
        fill="#3B7A5D"
        fillOpacity="0.85"
      />
      <rect
        x="69"
        y="48"
        width="6"
        height="8"
        fill="#3B7A5D"
        fillOpacity="0.75"
      />
      <rect
        x="91"
        y="48"
        width="6"
        height="8"
        fill="#3B7A5D"
        fillOpacity="0.75"
      />
      <rect
        x="58"
        y="56"
        width="52"
        height="36"
        rx="6"
        fill="url(#mediaGrad)"
      />
      <path d="M34 52L58 60V88L34 96V52Z" fill="#296148" fillOpacity="0.88" />
      <circle cx="84" cy="74" r="8" fill="#1F4E39" fillOpacity="0.4" />
      <path
        d="M78 96L54 140M84 96V140M90 96L114 140"
        stroke="url(#mediaGrad)"
        strokeWidth="5"
        strokeLinecap="round"
      />
    </svg>
  ),

  Cleaning: (
    <svg
      viewBox="0 0 160 150"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-full object-contain"
    >
      <defs>
        <linearGradient
          id="cleaningGrad"
          x1="75"
          y1="25"
          x2="75"
          y2="145"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#3B7A5D" stopOpacity="0.88" />
          <stop offset="100%" stopColor="#8CC2A6" stopOpacity="0.3" />
        </linearGradient>
      </defs>
      {/* Sparkles */}
      <path
        d="M36 52L38.5 59.5L46 62L38.5 64.5L36 72L33.5 64.5L26 62L33.5 59.5L36 52Z"
        fill="#4E9A76"
        fillOpacity="0.75"
      />
      <path
        d="M49 34L50.5 38.5L55 40L50.5 41.5L49 46L47.5 41.5L43 40L47.5 38.5L49 34Z"
        fill="#4E9A76"
        fillOpacity="0.65"
      />
      {/* Spray Nozzle & Trigger */}
      <path d="M54 36H84L88 44H62L54 36Z" fill="#2E6B4F" fillOpacity="0.85" />
      <path
        d="M62 44L56 56"
        stroke="#2E6B4F"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeOpacity="0.8"
      />
      {/* Bottle Neck */}
      <rect
        x="66"
        y="44"
        width="16"
        height="12"
        rx="2"
        fill="#4E9172"
        fillOpacity="0.75"
      />
      {/* Spray Bottle Body */}
      <path
        d="M62 56H86L94 82V132C94 136.4 90.4 140 86 140H62C57.6 140 54 136.4 54 132V82L62 56Z"
        fill="url(#cleaningGrad)"
      />
      {/* Folded Microfiber Cloth Beside Bottle */}
      <path
        d="M96 116C96 112 100 109 105 109H132C137 109 140 112 140 116V122H96V116Z"
        fill="#5CA07F"
        fillOpacity="0.75"
      />
      <path
        d="M93 122H143V132C143 136.4 139.4 140 135 140H101C96.6 140 93 136.4 93 132V122Z"
        fill="#3B7A5D"
        fillOpacity="0.65"
      />
    </svg>
  ),
  Kids: <BlendedEventImage src="/images/kidsServ.jpeg" />,
  Coordinators: (
    <svg
      viewBox="0 0 160 150"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-full object-contain"
    >
      <defs>
        <linearGradient
          id="coordGrad"
          x1="80"
          y1="25"
          x2="80"
          y2="145"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#3B7A5D" stopOpacity="0.88" />
          <stop offset="100%" stopColor="#8CC2A6" stopOpacity="0.25" />
        </linearGradient>
      </defs>
      {/* Clipboard Body */}
      <rect
        x="44"
        y="38"
        width="68"
        height="96"
        rx="10"
        fill="url(#coordGrad)"
      />
      {/* Clipboard Top Clip */}
      <rect
        x="64"
        y="30"
        width="28"
        height="14"
        rx="4"
        fill="#2E6B4F"
        fillOpacity="0.85"
      />
      <circle cx="78" cy="35" r="2.5" fill="#E3F1EA" />
      {/* Checklist Lines & Checkmarks */}
      <path
        d="M57 62L61 66L68 58"
        stroke="#1F4E39"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeOpacity="0.75"
      />
      <rect
        x="74"
        y="60"
        width="26"
        height="4"
        rx="2"
        fill="#1F4E39"
        fillOpacity="0.45"
      />
      <path
        d="M57 82L61 86L68 78"
        stroke="#1F4E39"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeOpacity="0.75"
      />
      <rect
        x="74"
        y="80"
        width="26"
        height="4"
        rx="2"
        fill="#1F4E39"
        fillOpacity="0.45"
      />
      <circle cx="62" cy="102" r="3" fill="#1F4E39" fillOpacity="0.45" />
      <rect
        x="74"
        y="100"
        width="22"
        height="4"
        rx="2"
        fill="#1F4E39"
        fillOpacity="0.35"
      />
      {/* Headset / Walkie Badge Accent */}
      <circle cx="114" cy="112" r="18" fill="#2E6B4F" fillOpacity="0.8" />
      <path
        d="M106 112C106 107.5 109.5 104 114 104C118.5 104 122 107.5 122 112V117C122 118.5 120.5 120 119 120H116"
        stroke="#E3F1EA"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  ),

  Sound: (
    <svg
      viewBox="0 0 160 150"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-full object-contain"
    >
      <defs>
        <linearGradient
          id="soundGrad"
          x1="80"
          y1="30"
          x2="80"
          y2="145"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#2F6D51" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#8CC2A6" stopOpacity="0.3" />
        </linearGradient>
      </defs>
      {/* Audio Waves Above Console */}
      <path
        d="M56 44C62 36 70 32 80 32C90 32 98 36 104 44"
        stroke="#3B7A5D"
        strokeWidth="3"
        strokeLinecap="round"
        strokeOpacity="0.65"
      />
      <path
        d="M66 52C70 47 75 45 80 45C85 45 90 47 94 52"
        stroke="#3B7A5D"
        strokeWidth="3"
        strokeLinecap="round"
        strokeOpacity="0.8"
      />
      {/* Angled Sound Mixing Console */}
      <path
        d="M34 68H126L136 132C136.6 136 133.5 140 129.5 140H30.5C26.5 140 23.4 136 24 132L34 68Z"
        fill="url(#soundGrad)"
      />
      {/* Equalizer Knobs Row */}
      <circle cx="48" cy="80" r="3.5" fill="#1F4E39" fillOpacity="0.6" />
      <circle cx="69" cy="80" r="3.5" fill="#1F4E39" fillOpacity="0.6" />
      <circle cx="91" cy="80" r="3.5" fill="#1F4E39" fillOpacity="0.6" />
      <circle cx="112" cy="80" r="3.5" fill="#1F4E39" fillOpacity="0.6" />
      {/* 4 Vertical Fader Tracks & Sliders */}
      <rect
        x="46"
        y="92"
        width="4"
        height="36"
        rx="2"
        fill="#1F4E39"
        fillOpacity="0.35"
      />
      <rect
        x="43"
        y="102"
        width="10"
        height="6"
        rx="2"
        fill="#1F4E39"
        fillOpacity="0.85"
      />

      <rect
        x="67"
        y="92"
        width="4"
        height="36"
        rx="2"
        fill="#1F4E39"
        fillOpacity="0.35"
      />
      <rect
        x="64"
        y="114"
        width="10"
        height="6"
        rx="2"
        fill="#1F4E39"
        fillOpacity="0.85"
      />

      <rect
        x="89"
        y="92"
        width="4"
        height="36"
        rx="2"
        fill="#1F4E39"
        fillOpacity="0.35"
      />
      <rect
        x="86"
        y="96"
        width="10"
        height="6"
        rx="2"
        fill="#1F4E39"
        fillOpacity="0.85"
      />

      <rect
        x="110"
        y="92"
        width="4"
        height="36"
        rx="2"
        fill="#1F4E39"
        fillOpacity="0.35"
      />
      <rect
        x="107"
        y="108"
        width="10"
        height="6"
        rx="2"
        fill="#1F4E39"
        fillOpacity="0.85"
      />
    </svg>
  ),
  Admin: (
    <svg
      viewBox="0 0 160 150"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-full object-contain"
    >
      <defs>
        <linearGradient
          id="adminGrad"
          x1="80"
          y1="30"
          x2="80"
          y2="145"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#3B7A5D" stopOpacity="0.88" />
          <stop offset="100%" stopColor="#8CC2A6" stopOpacity="0.25" />
        </linearGradient>
      </defs>
      {/* Back Document / Ledger Sheet */}
      <rect
        x="38"
        y="34"
        width="56"
        height="72"
        rx="8"
        fill="#4E9172"
        fillOpacity="0.35"
      />
      <rect
        x="48"
        y="48"
        width="28"
        height="4"
        rx="2"
        fill="#1F4E39"
        fillOpacity="0.45"
      />
      <rect
        x="48"
        y="58"
        width="36"
        height="4"
        rx="2"
        fill="#1F4E39"
        fillOpacity="0.35"
      />
      <rect
        x="48"
        y="68"
        width="22"
        height="4"
        rx="2"
        fill="#1F4E39"
        fillOpacity="0.35"
      />

      {/* Laptop Screen */}
      <rect
        x="52"
        y="64"
        width="74"
        height="48"
        rx="6"
        fill="url(#adminGrad)"
      />
      <rect
        x="58"
        y="70"
        width="62"
        height="36"
        rx="3"
        fill="#E3F1EA"
        fillOpacity="0.55"
      />
      {/* Dashboard Bars Inside Screen */}
      <rect
        x="66"
        y="88"
        width="8"
        height="12"
        rx="2"
        fill="#2E6B4F"
        fillOpacity="0.65"
      />
      <rect
        x="78"
        y="82"
        width="8"
        height="18"
        rx="2"
        fill="#2E6B4F"
        fillOpacity="0.8"
      />
      <rect
        x="90"
        y="76"
        width="8"
        height="24"
        rx="2"
        fill="#1F4E39"
        fillOpacity="0.85"
      />

      {/* Laptop Base */}
      <path
        d="M42 112H136L131 120H47L42 112Z"
        fill="#2E6B4F"
        fillOpacity="0.85"
      />

      {/* Shield / Key Badge Accent at Top-Right */}
      <path
        d="M116 32L132 38V50C132 60.5 125.2 69.8 116 73C106.8 69.8 100 60.5 100 50V38L116 32Z"
        fill="#2E6B4F"
        fillOpacity="0.85"
      />
      <path
        d="M111 52L114.5 55.5L122 48"
        stroke="#E3F1EA"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  ),
};

export function AddEventCardArtwork({
  className = "absolute inset-0",
}: {
  className?: string;
}) {
  return (
    <div
      className={`pointer-events-none select-none overflow-hidden ${className}`}
      style={{
        WebkitMaskImage:
          "linear-gradient(to bottom, transparent 0%, black 8%, black 98%, transparent 100%), linear-gradient(to right, transparent 0%, black 3%, black 97%, transparent 100%)",
        WebkitMaskComposite: "source-in",
        maskImage:
          "linear-gradient(to bottom, transparent 0%, black 8%, black 98%, transparent 100%), linear-gradient(to right, transparent 0%, black 3%, black 97%, transparent 100%)",
        maskComposite: "intersect",
      }}
      aria-hidden="true"
    >
      <img
        src="/images/addEventServe.jpeg"
        alt=""
        aria-hidden="true"
        className="w-full h-full object-cover object-bottom mix-blend-multiply opacity-95 select-none"
      />
    </div>
  );
}

const customCategoryArtwork = (
  <svg
    viewBox="0 0 160 150"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className="w-full h-full object-contain"
    aria-hidden="true"
  >
    {/* Subtle sage leaf silhouette */}
    <path
      d="M42 126C44 78 82 46 134 36C124 88 92 122 42 126Z"
      fill="#77BA98"
      fillOpacity="0.45"
    />
    <path
      d="M42 126C78 124 114 96 134 36C100 72 72 98 42 126Z"
      fill="#3B7A5D"
      fillOpacity="0.38"
    />
    <path
      d="M42 126C74 96 104 68 132 39"
      stroke="#1F4E39"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeOpacity="0.4"
    />
    {/* Accent sparkles */}
    <path
      d="M52 44L54.8 52.2L63 55L54.8 57.8L52 66L49.2 57.8L41 55L49.2 52.2L52 44Z"
      fill="#4E9A76"
      fillOpacity="0.65"
    />
    <path
      d="M118 96L119.8 101.2L125 103L119.8 104.8L118 110L116.2 104.8L111 103L116.2 101.2L118 96Z"
      fill="#3B7A5D"
      fillOpacity="0.55"
    />
  </svg>
);

export function EventCategoryArtwork({
  category,
}: {
  category: EventCategory;
}) {
  return artworkByCategory[category] ?? customCategoryArtwork;
}
