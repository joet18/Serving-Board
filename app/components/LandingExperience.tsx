"use client";

import { useState } from "react";
import Link from "next/link";
import { ServingBoardLogo } from "../board/components";

const ACTIVE_CTA_CLASS =
  "bg-[#164E3B] text-white border-[#164E3B] shadow-[0_12px_28px_-6px_rgba(22,78,59,0.38)] -translate-y-0.5";

const INACTIVE_CTA_CLASS =
  "bg-white/75 text-[#153829] border-[#CFE2D8] shadow-[0_4px_14px_rgba(21,56,41,0.06)]";

export default function LandingExperience() {
  const [activeCta, setActiveCta] = useState<"signin" | "signup">("signup");

  return (
    <main className="relative min-h-screen overflow-hidden bg-transparent text-[#123d30]">
      {/* Centered Logo & Auth CTAs */}
      <section className="relative z-10 mx-auto flex min-h-screen w-full max-w-md flex-col items-center justify-center gap-8 px-6 py-12 text-center">
        <div className="animate-fade-up">
          <ServingBoardLogo variant="dark" width={52} height={50} />
        </div>

        <div
          className="animate-fade-up flex flex-wrap items-center justify-center gap-3.5"
          style={{ animationDelay: "80ms" }}
          onMouseLeave={() => setActiveCta("signup")}
        >
          <Link
            href="/login?mode=signin"
            onMouseEnter={() => setActiveCta("signin")}
            onFocus={() => setActiveCta("signin")}
            className={`inline-flex min-w-[144px] items-center justify-center rounded-full border px-7 py-3 text-sm font-semibold backdrop-blur-sm transition-all duration-300 ease-out active:scale-[0.97] ${
              activeCta === "signin" ? ACTIVE_CTA_CLASS : INACTIVE_CTA_CLASS
            }`}
          >
            Sign In
          </Link>
          <Link
            href="/login?mode=signup"
            onMouseEnter={() => setActiveCta("signup")}
            onFocus={() => setActiveCta("signup")}
            className={`inline-flex min-w-[144px] items-center justify-center rounded-full border px-7 py-3 text-sm font-semibold backdrop-blur-sm transition-all duration-300 ease-out active:scale-[0.97] ${
              activeCta === "signup" ? ACTIVE_CTA_CLASS : INACTIVE_CTA_CLASS
            }`}
          >
            Sign Up
          </Link>
        </div>
      </section>
    </main>
  );
}
