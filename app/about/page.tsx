"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  HeartHandshake,
  Sparkles,
  Users,
  Search,
  MousePointerClick,
  Smile,
  CalendarCheck,
  Layers,
  UserPlus,
  Tag,
} from "lucide-react";
import { DashboardShell } from "../components/DashboardShell";
import { HeaderChurchBackdrop } from "../components/HeaderChurchBackdrop";
import {
  EventCategoryArtwork,
  AddEventCardArtwork,
} from "../components/EventCategoryArtwork";
import {
  DEFAULT_CATEGORIES,
  type EventCategory,
} from "../components/eventCardComponent";
import { FaqAccordion } from "../components/FaqAccordion";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:1324";
const SESSION_KEY = "user.session";

interface ImpactStats {
  openOpportunities: number | null;
  spotsAvailable: number | null;
  ministryTeams: number;
  customCategories: string[];
  isLive: boolean;
}

const DEFAULT_STATS: ImpactStats = {
  openOpportunities: null,
  spotsAvailable: null,
  ministryTeams: DEFAULT_CATEGORIES.length,
  customCategories: [],
  isLive: false,
};

const WHY_WE_SERVE_ITEMS = [
  {
    title: "Use Your Gifts",
    description:
      "Every skill matters—from music and media to welcoming guests, organizing schedules, and caring for families.",
    icon: Sparkles,
  },
  {
    title: "Build Real Community",
    description:
      "Serving side by side turns Sunday faces into lasting friendships rooted in shared purpose and care.",
    icon: Users,
  },
  {
    title: "Serve With Joy",
    description:
      "Clear expectations, flexible shifts, and simple sign-ups let you show up prepared and encouraged.",
    icon: HeartHandshake,
  },
] as const;

const MINISTRY_TEAMS: {
  name: (typeof DEFAULT_CATEGORIES)[number];
  description: string;
}[] = [
  {
    name: "Worship",
    description: "Lead the congregation in heartfelt song and rehearsal prep.",
  },
  {
    name: "Outreach",
    description: "Bless our neighborhood through service drives and care events.",
  },
  {
    name: "Media",
    description: "Capture gatherings, manage slides, and support live streams.",
  },
  {
    name: "Cleaning",
    description: "Keep our sanctuary and rooms warm, tidy, and guest-ready.",
  },
  {
    name: "Kids",
    description: "Share Bible stories, play, and safe care for younger families.",
  },
  {
    name: "Coordinators",
    description: "Guide volunteers, track check-ins, and keep Sundays smooth.",
  },
  {
    name: "Sound",
    description: "Balance microphones, monitors, and room audio each gathering.",
  },
  {
    name: "Admin",
    description: "Support scheduling, rosters, and behind-the-scenes planning.",
  },
];

const HOW_IT_WORKS_STEPS = [
  {
    step: "01",
    title: "Browse & Filter",
    description:
      "Search upcoming opportunities by keyword or filter by ministry team to match your availability.",
    icon: Search,
  },
  {
    step: "02",
    title: "One-Click Join",
    description:
      "Claim an open spot instantly—and leave just as easily if your week unexpectedly changes.",
    icon: MousePointerClick,
  },
  {
    step: "03",
    title: "Show Up & Serve",
    description:
      "Meet your team lead, jump into the role, and make a meaningful difference together.",
    icon: Smile,
  },
] as const;

function parseEventArray(data: unknown): Record<string, unknown>[] | null {
  const rawList: unknown[] | null = Array.isArray(data)
    ? data
    : data &&
        typeof data === "object" &&
        "events" in data &&
        Array.isArray((data as { events: unknown }).events)
      ? (data as { events: unknown[] }).events
      : data &&
          typeof data === "object" &&
          "data" in data &&
          Array.isArray((data as { data: unknown }).data)
        ? (data as { data: unknown[] }).data
        : null;

  if (!rawList) return null;
  return rawList.filter(
    (item): item is Record<string, unknown> =>
      typeof item === "object" && item !== null,
  );
}

export default function AboutPage() {
  const router = useRouter();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [stats, setStats] = useState<ImpactStats>(DEFAULT_STATS);

  useEffect(() => {
    const controller = new AbortController();

    async function loadImpactStats() {
      try {
        const response = await fetch(`${API_BASE_URL}/api/events?scope=board`, {
          method: "GET",
          signal: controller.signal,
        });
        if (!response.ok) return;

        const data = await response.json().catch(() => null);
        if (controller.signal.aborted) return;

        const rows = parseEventArray(data);
        if (!rows) return;

        const defaultLower = new Set(
          DEFAULT_CATEGORIES.map((cat) => cat.toLowerCase()),
        );
        const allCategories = new Set<string>(defaultLower);
        const customMap = new Map<string, string>();

        let openOpportunities = 0;
        let spotsAvailable = 0;

        for (const row of rows) {
          const filled = Number(row.spotsFilled ?? row.spots_filled ?? 0);
          const total = Number(row.spotsTotal ?? row.spots_total ?? 0);
          const safeFilled = Number.isFinite(filled) ? filled : 0;
          const safeTotal = Number.isFinite(total) ? total : 0;
          const remaining = Math.max(safeTotal - safeFilled, 0);

          if (safeTotal === 0 || remaining > 0) {
            openOpportunities += 1;
          }
          spotsAvailable += remaining;

          if (typeof row.category === "string") {
            const trimmed = row.category.trim();
            if (trimmed.length > 0) {
              const key = trimmed.toLowerCase();
              allCategories.add(key);
              if (!defaultLower.has(key) && !customMap.has(key)) {
                customMap.set(key, trimmed);
              }
            }
          }
        }

        setStats({
          openOpportunities,
          spotsAvailable,
          ministryTeams: allCategories.size,
          customCategories: Array.from(customMap.values()).sort((a, b) =>
            a.localeCompare(b),
          ),
          isLive: true,
        });
      } catch {
        // Gracefully keep default offline impact stats when the API is unavailable.
      }
    }

    void loadImpactStats();

    return () => {
      controller.abort();
    };
  }, []);

  function handleLogout() {
    try {
      sessionStorage.removeItem(SESSION_KEY);
    } catch {
      // Ignore storage access errors during sign-out navigation.
    }
    router.replace("/login");
  }

  const contentPadding = isSidebarOpen ? "pl-8" : "pl-24";

  return (
    <DashboardShell
      activeRoute="about"
      isSidebarOpen={isSidebarOpen}
      onSidebarOpenChange={setIsSidebarOpen}
      onLogout={handleLogout}
    >
      {/* 1. Hero Banner */}
      <header
        className={`relative flex items-center justify-between gap-4 pr-0 pt-0 pb-6 overflow-hidden transition-all duration-300 ease-in-out ${contentPadding}`}
      >
        <div className="animate-fade-up relative z-10 max-w-xl shrink-0 pt-10">
          <p className="inline-flex items-center gap-2 rounded-full border border-[#CCE3D7] bg-white/80 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-[#3A6351] shadow-xs">
            About Serving Board
          </p>
          <h1 className="mt-4 text-4xl sm:text-5xl font-semibold leading-[1.12] tracking-tight text-[#123d30]">
            Together in service, for His kingdom.
          </h1>
          <p className="mt-4 text-base sm:text-lg leading-relaxed text-[#4C6B5D]">
            Serving Board brings every ministry team together in one calm,
            welcoming place—so discovering needs and stepping into service is
            simple for everyone.
          </p>
          <svg
            viewBox="0 0 90 14"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="relative z-10 ml-0 mt-3 w-20 h-3 opacity-75"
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

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              href="/board"
              className="group inline-flex items-center gap-2 rounded-full bg-[#153829] px-5 py-2.5 text-sm font-semibold text-white shadow-[0_6px_18px_rgba(21,56,41,0.2)] transition-all hover:bg-[#1e4d39] hover:-translate-y-0.5"
            >
              <span>Explore Open Shifts</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>

        <HeaderChurchBackdrop />
      </header>

      <div
        className={`space-y-12 pb-14 pr-6 sm:pr-8 transition-all duration-300 ease-in-out ${contentPadding}`}
      >
        {/* 2. Why We Serve */}
        <section aria-labelledby="why-we-serve-heading">
          <div className="mb-5">
            <h2
              id="why-we-serve-heading"
              className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#123d30]"
            >
              Why We Serve
            </h2>
            <p className="mt-1 text-sm sm:text-base text-[#4C6B5D]">
              Small acts of faithfulness help the whole church family flourish.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {WHY_WE_SERVE_ITEMS.map(({ title, description, icon: Icon }, idx) => (
              <article
                key={title}
                style={{ animationDelay: `${idx * 80}ms` }}
                className="animate-fade-up rounded-[22px] border border-[#DCEAE2] bg-white p-6 shadow-[0_2px_12px_rgba(21,56,41,0.04)] transition-all duration-200 hover:border-[#B5D3C3] hover:shadow-[0_6px_20px_rgba(21,56,41,0.08)]"
              >
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#E3F1EA] text-[#153829]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-4 text-lg font-bold text-[#12261E]">
                  {title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#4C6B5D]">
                  {description}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* 3. Live Serving Impact Strip */}
        <section
          aria-labelledby="serving-impact-heading"
          className="animate-fade-up [animation-delay:200ms] relative overflow-hidden rounded-3xl bg-[#164E3B] px-6 py-8 sm:px-8 sm:py-9 text-white shadow-[0_14px_34px_-12px_rgba(16,42,30,0.4)]"
        >
          <div
            className="pointer-events-none absolute -right-12 -top-16 h-56 w-56 rounded-full bg-[#A5DEC0]/10 blur-2xl"
            aria-hidden="true"
          />
          <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-sm">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#A5DEC0]">
                {stats.isLive ? "Live Serving Impact" : "Serving Snapshot"}
              </p>
              <h2
                id="serving-impact-heading"
                className="mt-1.5 text-2xl font-semibold tracking-tight text-white"
              >
                Hands ready across every team
              </h2>
              <p className="mt-1.5 text-sm text-white/75">
                {stats.isLive
                  ? "Updated directly from active opportunities on the board."
                  : "Live shift counts appear automatically when connected to the API."}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 lg:gap-6 flex-1 lg:max-w-2xl">
              <div className="rounded-2xl border border-white/15 bg-white/10 px-5 py-4 backdrop-blur-xs">
                <div className="flex items-center gap-2 text-xs font-medium text-[#CCE3D7]">
                  <CalendarCheck className="h-4 w-4" aria-hidden="true" />
                  <span>Open Opportunities</span>
                </div>
                <p className="mt-2 text-3xl font-bold tracking-tight">
                  {stats.openOpportunities !== null
                    ? stats.openOpportunities
                    : "—"}
                </p>
              </div>

              <div className="rounded-2xl border border-white/15 bg-white/10 px-5 py-4 backdrop-blur-xs">
                <div className="flex items-center gap-2 text-xs font-medium text-[#CCE3D7]">
                  <UserPlus className="h-4 w-4" aria-hidden="true" />
                  <span>Spots Available</span>
                </div>
                <p className="mt-2 text-3xl font-bold tracking-tight">
                  {stats.spotsAvailable !== null ? stats.spotsAvailable : "—"}
                </p>
              </div>

              <div className="rounded-2xl border border-white/15 bg-white/10 px-5 py-4 backdrop-blur-xs">
                <div className="flex items-center gap-2 text-xs font-medium text-[#CCE3D7]">
                  <Layers className="h-4 w-4" aria-hidden="true" />
                  <span>Ministry Teams</span>
                </div>
                <p className="mt-2 text-3xl font-bold tracking-tight">
                  {stats.ministryTeams}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 4. Ministry Teams Overview */}
        <section aria-labelledby="ministry-teams-heading">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2
                id="ministry-teams-heading"
                className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#123d30]"
              >
                Ministry Teams Overview
              </h2>
              <p className="mt-1 text-sm sm:text-base text-[#4C6B5D]">
                Select any team to jump straight to its open opportunities.
              </p>
            </div>
            <Link
              href="/board"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#153829] hover:text-[#2D6A4F] transition"
            >
              <span>View all shifts</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {MINISTRY_TEAMS.map((team) => (
              <Link
                key={team.name}
                href={`/board?category=${encodeURIComponent(team.name)}`}
                className="group relative flex min-h-[168px] flex-col justify-between overflow-hidden rounded-[22px] border border-[#DCEAE2] bg-white p-5 shadow-[0_2px_12px_rgba(21,56,41,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#B5D3C3] hover:shadow-[0_6px_20px_rgba(21,56,41,0.08)]"
              >
                {/* Ambient artwork wash */}
                <div
                  className="pointer-events-none absolute inset-y-0 right-0 w-[56%] bg-gradient-to-l from-[#CCE3D7]/70 via-[#E3F1EA]/35 to-transparent"
                  aria-hidden="true"
                >
                  <div className="absolute -right-1 bottom-0 flex h-[84%] w-28 items-end justify-center opacity-70 transition-transform duration-300 group-hover:scale-105">
                    <EventCategoryArtwork
                      category={team.name as EventCategory}
                    />
                  </div>
                </div>

                <div className="relative z-10 max-w-[78%]">
                  <span className="inline-flex items-center rounded-full bg-[#CEE5D9] px-3 py-1 text-xs font-semibold text-[#153829]">
                    {team.name}
                  </span>
                  <p className="mt-3 text-sm leading-snug text-[#4C6B5D]">
                    {team.description}
                  </p>
                </div>

                <div className="relative z-10 mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#153829]">
                  <span>Browse shifts</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </div>
              </Link>
            ))}
          </div>

          {stats.customCategories.length > 0 && (
            <div className="mt-5 flex flex-wrap items-center gap-2.5 rounded-2xl border border-[#DCEAE2] bg-[#F2F8F5]/90 px-5 py-3.5">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#3A6351]">
                <Tag className="h-3.5 w-3.5" aria-hidden="true" />
                Community-created teams:
              </span>
              {stats.customCategories.map((category) => (
                <Link
                  key={category}
                  href={`/board?category=${encodeURIComponent(category)}`}
                  className="inline-flex items-center gap-1 rounded-full border border-[#CCE3D7] bg-white px-3 py-1 text-xs font-semibold text-[#153829] transition hover:border-[#153829] hover:bg-[#153829] hover:text-white"
                >
                  <span>{category}</span>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* 5. How It Works */}
        <section aria-labelledby="how-it-works-heading">
          <div className="mb-5">
            <h2
              id="how-it-works-heading"
              className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#123d30]"
            >
              How It Works
            </h2>
            <p className="mt-1 text-sm sm:text-base text-[#4C6B5D]">
              From finding a need to serving with your team in three simple
              steps.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {HOW_IT_WORKS_STEPS.map(({ step, title, description, icon: Icon }) => (
              <div
                key={step}
                className="relative flex flex-col rounded-[22px] border border-[#DCEAE2] bg-[#F2F8F5]/90 p-6 shadow-[0_2px_10px_rgba(21,56,41,0.03)]"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold tracking-widest text-[#3A6351]">
                    STEP {step}
                  </span>
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white border border-[#CCE3D7] text-[#153829]">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                </div>
                <h3 className="mt-4 text-lg font-bold text-[#12261E]">
                  {title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#4C6B5D]">
                  {description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 6. FAQ Accordion */}
        <section aria-labelledby="faq-heading" className="max-w-4xl">
          <div className="mb-5">
            <h2
              id="faq-heading"
              className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#123d30]"
            >
              Frequently Asked Questions
            </h2>
            <p className="mt-1 text-sm sm:text-base text-[#4C6B5D]">
              Helpful answers before you join your first shift or create an
              event.
            </p>
          </div>
          <FaqAccordion />
        </section>

        {/* 7. Closing CTA Card */}
        <section
          aria-labelledby="closing-cta-heading"
          className="relative overflow-hidden rounded-3xl border border-[#CCE3D7] bg-[#F2F8F5] shadow-[0_12px_30px_-12px_rgba(21,56,41,0.12)]"
        >
          <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-[46%] sm:block">
            <AddEventCardArtwork className="absolute inset-0 opacity-85" />
          </div>
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#F2F8F5] via-[#F2F8F5]/95 to-[#F2F8F5]/25"
            aria-hidden="true"
          />

          <div className="relative z-10 max-w-xl px-7 py-10 sm:px-10 sm:py-12">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#3A6351]">
              Ready to step in?
            </p>
            <h2
              id="closing-cta-heading"
              className="mt-2 text-2xl sm:text-3xl font-semibold tracking-tight text-[#123d30]"
            >
              Find a place to serve this week.
            </h2>
            <p className="mt-2.5 text-sm sm:text-base leading-relaxed text-[#4C6B5D]">
              Explore open shifts across every team, or sign in to track your
              enrolled events and post new opportunities for the church family.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                href="/board"
                className="group inline-flex items-center gap-2 rounded-full bg-[#153829] px-5 py-2.5 text-sm font-semibold text-white shadow-[0_4px_14px_rgba(21,56,41,0.2)] transition hover:bg-[#1e4d39]"
              >
                <span>Go to Serving Board</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center rounded-full border border-[#CCE3D7] bg-white px-5 py-2.5 text-sm font-semibold text-[#153829] transition hover:bg-[#E3F1EA]"
              >
                Sign In
              </Link>
            </div>
          </div>
        </section>
      </div>
    </DashboardShell>
  );
}
