"use client";
import { useState, useEffect, useMemo, type CSSProperties } from "react";
import { ServingBoardLogo, NavTabItem, SidebarLeafFooter } from "./components";
import { HeaderChurchBackdrop } from "../components/HeaderChurchBackdrop";
import { EventCard, type ServingEvent } from "../components/eventCardComponent";
import { AddEventCard } from "../components/AddEventCard";
import {
  LayoutDashboard,
  CalendarDays,
  ClipboardList,
  Info,
  LogOut,
} from "lucide-react";
import { EventCategoryArtwork } from "../components/EventCategoryArtwork";
import {
  SearchFilterBar,
  type CategoryFilter,
} from "../components/searchFiterbar";

const events: ServingEvent[] = [
  {
    id: "1",
    category: "Worship",
    title: "Sunday Service Support",
    description: "Help with worship and media setup.",
    date: "Sun, Nov 30, 2025",
    spotsFilled: 50,
    spotsTotal: 60,
  },
  {
    id: "2",
    category: "Outreach",
    title: "Community Food Drive",
    description: "Serve meals to our community.",
    date: "Sun, Nov 30, 2025",
    spotsFilled: 20,
    spotsTotal: 40,
  },
  {
    id: "3",
    category: "Media",
    title: "Media Team",
    description: "Capture and share the message.",
    date: "Sun, Nov 30, 2025",
    spotsFilled: 10,
    spotsTotal: 15,
  },
  {
    id: "5",
    category: "Kids",
    title: "Sunday School Teaching",
    description: "Lead Bible stories and activities for kids.",
    date: "Sun, Dec 6, 2026",
    spotsFilled: 6,
    spotsTotal: 10,
  },
  {
    id: "6",
    category: "Coordinators",
    title: "Service Floor Coordinators",
    description: "Guide volunteers and keep schedules on track.",
    date: "Sun, Dec 6, 2026",
    spotsFilled: 4,
    spotsTotal: 6,
  },
  {
    id: "7",
    category: "Sound",
    title: "Sound & Audio Mixing",
    description: "Manage stage mics and live sanctuary audio.",
    date: "Sun, Dec 6, 2026",
    spotsFilled: 3,
    spotsTotal: 4,
  },
  {
    id: "8",
    category: "Admin",
    title: "Welcome Desk & Registration",
    description: "Check in guests and manage weekly rosters.",
    date: "Sun, Dec 6, 2026",
    spotsFilled: 2,
    spotsTotal: 4,
  },
];

export default function BoardPage() {
  const [username, setusername] = useState("");
  const [issidebaropen, setissidebaropen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] =
    useState<CategoryFilter>("All");
  useEffect(() => {
    async function getUser() {
      const ss_session = sessionStorage.getItem("user.session");
      if (!ss_session) {
        return;
      }

      const session = JSON.parse(ss_session);

      const responce = await fetch("http://localhost:1324/api/users/me", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${session.token}`,
        },
      });
      const data = await responce.json();
      if (!responce.ok) {
        console.error(data);
        return;
      }
      setusername(data.username);
    }
    getUser();
  }, []);

  const filteredEvents = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return events.filter((event) => {
      const matchesCategory =
        selectedCategory === "All" || event.category === selectedCategory;

      const matchesQuery =
        query.length === 0 ||
        event.title.toLowerCase().includes(query) ||
        event.description.toLowerCase().includes(query) ||
        event.category.toLowerCase().includes(query);

      return matchesCategory && matchesQuery;
    });
  }, [searchQuery, selectedCategory]);

  const eventCount = filteredEvents.length;

  // Keep the 3:4 motivational card fixed at top-right (directly beneath SearchFilterBar)
  // across every search and filter state, including 0 results, while events fill around it.
  const topEvents = filteredEvents.slice(0, 4);
  const topCount = topEvents.length;
  const bottomEvents = filteredEvents.slice(4);
  const bottomRemainder = bottomEvents.length % 3;

  return (
    <main className="relative min-h-screen overflow-x-hidden bg-gradient-to-br from-[#e8f4ed] via-[#fafffc] to-[#d5ebdf] text-[#123d30]">
      {/* Dashboard content */}
      <div className="relative z-10 min-h-screen">
        {/* Sidebar section */}
        <aside
          onMouseEnter={() => setissidebaropen(true)}
          onMouseLeave={() => setissidebaropen(false)}
          className={`fixed z-30 bg-[#164E3B] text-white shadow-xl
    flex flex-col justify-between
    transition-all duration-300 ease-in-out overflow-hidden
    ${
      issidebaropen
        ? "top-0 left-0 h-screen w-56 rounded-none p-5"
        : "top-1/2 -translate-y-1/2 left-4 h-[24rem] w-16 rounded-full p-3"
    }`}
        >
          {/* TOP SECTION: Logo and navigation */}
          <div className="w-full flex flex-col items-center">
            {/* Logo */}
            <ServingBoardLogo
              showText={issidebaropen}
              variant="light"
              width={issidebaropen ? 70 : 32}
              height={issidebaropen ? 68 : 32}
            />

            {/* Navigation items */}
            <div className="w-full flex flex-col gap-3 mt-10">
              <NavTabItem
                label="Board"
                icon={<LayoutDashboard size={20} />}
                active={true}
                showLabel={issidebaropen}
                onClick={() => {}}
              />

              <NavTabItem
                label="My Events"
                icon={<CalendarDays size={20} />}
                showLabel={issidebaropen}
                onClick={() => {}}
              />

              <NavTabItem
                label="About"
                icon={<Info size={20} />}
                showLabel={issidebaropen}
                onClick={() => {}}
              />
            </div>
          </div>

          {/* MIDDLE SECTION: Logout */}
          <div className="w-full">
            {issidebaropen && (
              <div className="border-t border-white/20 mb-6 mx-3" />
            )}

            <NavTabItem
              label="Logout"
              icon={<LogOut size={20} />}
              showLabel={issidebaropen}
              onClick={() => {}}
            />
          </div>

          {/* BOTTOM SECTION: Decoration and message */}
          <SidebarLeafFooter issidebaropen={issidebaropen} />
        </aside>
        {/* Page content wrapper */}
        <div
          className={`min-h-screen transition-all duration-300 ease-in-out ${
            issidebaropen ? "pl-56" : "pl-0"
          }`}
        >
          {/* Hero section */}
          <header className="relative flex items-center justify-between gap-4 pl-8 pr-0 pt-0 pb-4 overflow-hidden">
            {/* Left: Greeting */}
            <div className="relative z-10 shrink-0 pt-8">
              <p className="text-lg text-[#52796a]">Welcome back,</p>
              <h1 className="text-5xl font-semibold tracking-tight">
                {username}
              </h1>
              <p className="mt-3 text-lg">
                Together in service, for His kingdom.
              </p>
              <svg
                viewBox="0 0 90 14"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="relative z-10 ml-0 mt-2.5 w-20 h-3 opacity-75"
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

            {/* Right: Dynamic Church Backdrop */}
            <HeaderChurchBackdrop />
          </header>

          {/* Board section */}
          {/* Board section */}
          <section
            className={`pr-8 pb-8 transition-all duration-300 ease-in-out ${
              issidebaropen ? "pl-8" : "pl-24"
            }`}
          >
            <div className="w-full space-y-6">
              <SearchFilterBar
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                selectedCategory={selectedCategory}
                onCategoryChange={setSelectedCategory}
                onToggleFilterDrawer={() => {
                  setSearchQuery("");
                  setSelectedCategory("All");
                }}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-[1fr_1fr_clamp(300px,25vw,370px)] gap-5">
                {/* Top-left 2-col area beside the pinned RHS portrait card (flattens below xl) */}
                <div className="contents xl:col-span-2 xl:grid xl:grid-cols-2 xl:gap-5">
                  {eventCount > 0 ? (
                    topEvents.map((event, idx) => {
                      const spanTwo =
                        topCount <= 2 || (topCount === 3 && idx === 2);

                      return (
                        <div
                          key={event.id}
                          style={{ "--ev-order": idx } as CSSProperties}
                          className={`flex flex-col order-[var(--ev-order)] xl:order-none [&>article]:flex-1 ${
                            spanTwo ? "xl:col-span-2" : ""
                          }`}
                        >
                          <EventCard event={event} />
                        </div>
                      );
                    })
                  ) : (
                    <div className="xl:col-span-2 flex flex-col items-center justify-center rounded-2xl border border-[#CCE3D7] bg-white/80 p-10 text-center">
                      <p className="text-sm font-medium text-[#153829]">
                        No serving opportunities match your search.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setSearchQuery("");
                          setSelectedCategory("All");
                        }}
                        className="mt-3 rounded-full bg-[#153829] px-4 py-1.5 text-xs font-medium text-white hover:bg-[#1E4D39] transition cursor-pointer"
                      >
                        Reset filters
                      </button>
                    </div>
                  )}
                </div>

                {/* Fixed RHS portrait card directly beneath SearchFilterBar */}
                <AddEventCard
                  className="order-[999] xl:order-none xl:col-start-3 xl:row-start-1"
                  onOpenCreateModal={() => {
                    // TODO: wire up create-event modal
                  }}
                />

                {/* Full-width 3-col rows underneath the top band */}
                {bottomEvents.map((event, idx) => {
                  const isLast = idx === bottomEvents.length - 1;
                  const colSpan =
                    isLast && bottomRemainder === 1
                      ? "xl:col-span-3"
                      : isLast && bottomRemainder === 2
                        ? "xl:col-span-2"
                        : "";

                  return (
                    <div
                      key={event.id}
                      style={{ "--ev-order": idx + 4 } as CSSProperties}
                      className={`flex flex-col order-[var(--ev-order)] xl:order-none [&>article]:flex-1 ${colSpan}`}
                    >
                      <EventCard event={event} />
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
