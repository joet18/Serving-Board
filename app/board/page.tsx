"use client";
import { Suspense, useState, useEffect, type CSSProperties } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { DashboardShell } from "../components/DashboardShell";
import { HeaderChurchBackdrop } from "../components/HeaderChurchBackdrop";
import {
  DEFAULT_CATEGORIES,
  EventCard,
  type EventCategory,
  type ServingEvent,
} from "../components/eventCardComponent";
import { AddEventCard } from "../components/AddEventCard";
import {
  CreateEventModal,
  type CreateEventPayload,
} from "../components/createEventModal";
import {
  SearchFilterBar,
  type CategoryFilter,
} from "../components/searchFiterbar";
import { API_BASE_URL, SESSION_KEY, getAuthToken } from "../../lib/api";

type BoardNavTab = "board" | "mine" | "enrolled";

const ISO_DATE_PREFIX = /^(\d{4})-(\d{2})-(\d{2})(?:$|[T\s])/;
const DATE_FORMATTER = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

function mergeCategories(...lists: readonly (readonly string[])[]): string[] {
  const seen = new Set<string>();
  const merged: string[] = [];
  for (const list of lists) {
    for (const raw of list) {
      if (typeof raw !== "string") continue;
      const trimmed = raw.trim().replace(/\s+/g, " ");
      if (!trimmed || trimmed.toLowerCase() === "all") continue;
      const key = trimmed.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      merged.push(trimmed);
    }
  }
  return merged;
}

function formatEventDate(value: unknown): string {
  if (typeof value !== "string") return "";
  const trimmed = value.trim();
  const match = ISO_DATE_PREFIX.exec(trimmed);
  if (!match) return trimmed;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  if (
    Number.isNaN(parsed.getTime()) ||
    parsed.getUTCFullYear() !== year ||
    parsed.getUTCMonth() !== month - 1 ||
    parsed.getUTCDate() !== day
  ) {
    return trimmed;
  }
  return DATE_FORMATTER.format(parsed);
}

function normalizeCategory(value: unknown): EventCategory {
  if (typeof value === "string") {
    const trimmed = value.trim().replace(/\s+/g, " ");
    if (trimmed) {
      const lower = trimmed.toLowerCase();
      const matched = DEFAULT_CATEGORIES.find(
        (cat) => cat.toLowerCase() === lower,
      );
      return matched ?? trimmed;
    }
  }
  return "Outreach";
}

function normalizeEvent(row: Record<string, unknown>): ServingEvent {
  const rawDate = row.date ?? row.event_date;
  const rawFilled = row.spotsFilled ?? row.spots_filled;
  const rawTotal = row.spotsTotal ?? row.spots_total;
  const rawIsEnrolled = row.isEnrolled ?? row.is_enrolled;
  const rawCreatorId = row.creatorId ?? row.creator_id;
  const rawIsSeeded = row.isSeeded ?? row.is_seeded;

  const spotsFilled = Number.isFinite(Number(rawFilled))
    ? Number(rawFilled)
    : 0;
  const spotsTotal = Number.isFinite(Number(rawTotal)) ? Number(rawTotal) : 0;

  return {
    id: String(row.id ?? ""),
    category: normalizeCategory(row.category),
    title: typeof row.title === "string" ? row.title : "",
    description: typeof row.description === "string" ? row.description : "",
    date: formatEventDate(rawDate),
    spotsFilled,
    spotsTotal,
    ...(typeof rawIsEnrolled === "boolean"
      ? { isEnrolled: rawIsEnrolled }
      : {}),
    creatorId:
      rawCreatorId !== null && rawCreatorId !== undefined
        ? String(rawCreatorId)
        : null,
    ...(typeof rawIsSeeded === "boolean" ? { isSeeded: rawIsSeeded } : {}),
  };
}

function extractApiError(data: unknown, fallback: string): string {
  if (data && typeof data === "object") {
    const record = data as Record<string, unknown>;
    const candidate = record.error ?? record.mssg ?? record.message;
    if (typeof candidate === "string" && candidate.trim().length > 0) {
      return candidate;
    }
  }
  return fallback;
}

function BoardPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialView = searchParams.get("view");
  const initialCategoryParam = searchParams.get("category")?.trim() || "";
  const initialCategory =
    initialCategoryParam && initialCategoryParam.toLowerCase() !== "all"
      ? normalizeCategory(initialCategoryParam)
      : "All";

  const [username, setusername] = useState("");
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [issidebaropen, setissidebaropen] = useState(false);
  const [activeNav, setActiveNav] = useState<BoardNavTab>(
    initialView === "my-events" ? "mine" : "board",
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] =
    useState<CategoryFilter>(initialCategory);
  const [availableCategories, setAvailableCategories] = useState<string[]>(() =>
    mergeCategories(
      DEFAULT_CATEGORIES,
      initialCategory !== "All" ? [initialCategory] : [],
    ),
  );
  const [events, setEvents] = useState<ServingEvent[]>([]);
  const [loadingEvents, setLoadingEvents] = useState(true);
  const [eventsError, setEventsError] = useState<string | null>(null);
  const [enrollingIds, setEnrollingIds] = useState<Record<string, boolean>>({});
  const [deletingIds, setDeletingIds] = useState<Record<string, boolean>>({});
  const [enrollError, setEnrollError] = useState<string | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    async function loadCategories() {
      try {
        const response = await fetch(`${API_BASE_URL}/api/events/categories`, {
          signal: controller.signal,
        });
        const data = await response.json().catch(() => null);
        if (controller.signal.aborted || !response.ok || !Array.isArray(data)) {
          return;
        }
        setAvailableCategories((prev) =>
          mergeCategories(DEFAULT_CATEGORIES, prev, data as string[]),
        );
      } catch {
        // Keep default categories if endpoint is temporarily unavailable.
      }
    }
    loadCategories();
    return () => {
      controller.abort();
    };
  }, [retryKey]);

  useEffect(() => {
    async function getUser() {
      const token = getAuthToken();
      if (!token) {
        return;
      }

      try {
        const response = await fetch(`${API_BASE_URL}/api/users/me`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        const data = await response.json().catch(() => null);
        if (!response.ok) {
          console.error(data);
          return;
        }
        if (data && typeof data.username === "string") {
          setusername(data.username);
        }
        if (data && data.id !== null && data.id !== undefined) {
          setCurrentUserId(String(data.id));
        }
      } catch (err) {
        console.error("Failed to fetch current user:", err);
      }
    }
    getUser();
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchEvents() {
      setLoadingEvents(true);
      setEventsError(null);

      const params = new URLSearchParams();
      params.set("scope", activeNav);
      if (selectedCategory !== "All") {
        params.set("category", selectedCategory);
      }
      const trimmedQuery = searchQuery.trim();
      if (trimmedQuery.length > 0) {
        params.set("q", trimmedQuery);
      }

      const token = getAuthToken();
      const headers: HeadersInit = {};
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      try {
        const response = await fetch(
          `${API_BASE_URL}/api/events?${params.toString()}`,
          {
            method: "GET",
            headers,
            signal: controller.signal,
          },
        );
        const data = await response.json().catch(() => null);
        if (controller.signal.aborted) return;

        if (!response.ok) {
          if (response.status === 401 && activeNav !== "board") {
            setEvents([]);
            setEventsError(
              "Please sign in to view your created and enrolled events.",
            );
            return;
          }
          setEvents([]);
          setEventsError(
            extractApiError(
              data,
              `Failed to load events (HTTP ${response.status}).`,
            ),
          );
          return;
        }

        const rawList: unknown[] | null = Array.isArray(data)
          ? data
          : data && typeof data === "object" && Array.isArray(data.events)
            ? data.events
            : data && typeof data === "object" && Array.isArray(data.data)
              ? data.data
              : null;

        if (!rawList) {
          setEvents([]);
          setEventsError("Unexpected response format from the events API.");
          return;
        }

        const normalized = rawList
          .filter(
            (item: unknown): item is Record<string, unknown> =>
              typeof item === "object" && item !== null,
          )
          .map(normalizeEvent);

        setEvents(normalized);
      } catch (err) {
        if (
          controller.signal.aborted ||
          (err instanceof Error && err.name === "AbortError")
        ) {
          return;
        }
        setEvents([]);
        setEventsError(
          err instanceof TypeError
            ? "Unable to reach the server. Please verify the API is running and try again."
            : err instanceof Error
              ? err.message
              : "Failed to load events.",
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoadingEvents(false);
        }
      }
    }

    fetchEvents();

    return () => {
      controller.abort();
    };
  }, [activeNav, selectedCategory, searchQuery, retryKey]);

  async function handleCreateEvent(payload: CreateEventPayload) {
    const token = getAuthToken();
    if (!token) {
      throw new Error("Please sign in before creating an event.");
    }

    const response = await fetch(`${API_BASE_URL}/api/events`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        title: payload.title,
        category: payload.category,
        description: payload.description,
        date: payload.date,
        spotsTotal: payload.spotsTotal,
      }),
    });

    const data = await response.json().catch(() => null);
    if (!response.ok) {
      throw new Error(
        extractApiError(
          data,
          `Failed to create event (HTTP ${response.status}).`,
        ),
      );
    }

    const rawCreated =
      data &&
      typeof data === "object" &&
      !Array.isArray(data) &&
      "event" in data &&
      data.event &&
      typeof data.event === "object" &&
      !Array.isArray(data.event)
        ? (data.event as Record<string, unknown>)
        : data &&
            typeof data === "object" &&
            !Array.isArray(data) &&
            "data" in data &&
            data.data &&
            typeof data.data === "object" &&
            !Array.isArray(data.data)
          ? (data.data as Record<string, unknown>)
          : data &&
              typeof data === "object" &&
              !Array.isArray(data) &&
              ("id" in data || "title" in data)
            ? (data as Record<string, unknown>)
            : null;

    if (!rawCreated) {
      throw new Error("Event was created, but the server returned no data.");
    }

    const created = normalizeEvent(rawCreated);
    setAvailableCategories((prev) =>
      mergeCategories(DEFAULT_CATEGORIES, prev, [created.category]),
    );
    const query = searchQuery.trim().toLowerCase();
    const matchesCategory =
      selectedCategory === "All" || created.category === selectedCategory;
    const matchesQuery =
      query.length === 0 ||
      created.title.toLowerCase().includes(query) ||
      created.description.toLowerCase().includes(query) ||
      created.category.toLowerCase().includes(query);

    if (activeNav !== "enrolled" && matchesCategory && matchesQuery) {
      setEventsError(null);
      setEvents((prev) => [created, ...prev]);
    }
  }

  async function handleToggleEnroll(targetEvent: ServingEvent) {
    const token = getAuthToken();
    if (!token) {
      setEnrollError("Please sign in to enroll in events.");
      return;
    }

    const eventId = targetEvent.id;
    if (enrollingIds[eventId]) return;

    const leaving = Boolean(targetEvent.isEnrolled);
    setEnrollError(null);
    setEnrollingIds((prev) => ({ ...prev, [eventId]: true }));

    try {
      const url = leaving
        ? `${API_BASE_URL}/api/events/${encodeURIComponent(eventId)}/enrollments/me`
        : `${API_BASE_URL}/api/events/${encodeURIComponent(eventId)}/enrollments`;

      const response = await fetch(url, {
        method: leaving ? "DELETE" : "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await response.json().catch(() => null);

      if (!response.ok) {
        setEnrollError(
          response.status === 401
            ? "Please sign in to enroll in events."
            : extractApiError(
                data,
                leaving
                  ? "Failed to leave event."
                  : "Failed to enroll in event.",
              ),
        );
        if (response.status === 409) {
          setRetryKey((k) => k + 1);
        }
        return;
      }

      const payload =
        data && typeof data === "object"
          ? (data as Record<string, unknown>)
          : {};
      const nextFilled =
        typeof payload.spotsFilled === "number"
          ? payload.spotsFilled
          : typeof payload.spots_filled === "number"
            ? payload.spots_filled
            : leaving
              ? Math.max(targetEvent.spotsFilled - 1, 0)
              : targetEvent.spotsFilled + 1;
      const nextTotal =
        typeof payload.spotsTotal === "number"
          ? payload.spotsTotal
          : typeof payload.spots_total === "number"
            ? payload.spots_total
            : targetEvent.spotsTotal;
      const nextEnrolled =
        typeof payload.isEnrolled === "boolean"
          ? payload.isEnrolled
          : typeof payload.is_enrolled === "boolean"
            ? payload.is_enrolled
            : !leaving;

      setEvents((prev) => {
        if (activeNav === "enrolled" && !nextEnrolled) {
          return prev.filter((item) => item.id !== eventId);
        }
        return prev.map((item) =>
          item.id === eventId
            ? {
                ...item,
                spotsFilled: nextFilled,
                spotsTotal: nextTotal,
                isEnrolled: nextEnrolled,
              }
            : item,
        );
      });
    } catch (err) {
      setEnrollError(
        err instanceof TypeError
          ? "Unable to reach the server. Please verify the API is running and try again."
          : err instanceof Error
            ? err.message
            : "Failed to update enrollment.",
      );
    } finally {
      setEnrollingIds((prev) => {
        const next = { ...prev };
        delete next[eventId];
        return next;
      });
    }
  }

  async function handleDeleteEvent(targetEvent: ServingEvent) {
    const token = getAuthToken();
    if (!token) {
      setEnrollError("Please sign in to delete an event.");
      return;
    }

    const eventId = targetEvent.id;
    if (deletingIds[eventId]) return;

    const confirmed = window.confirm(
      `Delete "${targetEvent.title}"? This cannot be undone.`,
    );
    if (!confirmed) return;

    setEnrollError(null);
    setDeletingIds((prev) => ({ ...prev, [eventId]: true }));

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/events/${encodeURIComponent(eventId)}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      const data = await response.json().catch(() => null);

      if (!response.ok) {
        setEnrollError(
          response.status === 401
            ? "Please sign in to delete an event."
            : extractApiError(
                data,
                `Failed to delete event (HTTP ${response.status}).`,
              ),
        );
        return;
      }

      setEvents((prev) => prev.filter((item) => item.id !== eventId));
    } catch (err) {
      setEnrollError(
        err instanceof TypeError
          ? "Unable to reach the server. Please verify the API is running and try again."
          : err instanceof Error
            ? err.message
            : "Failed to delete event.",
      );
    } finally {
      setDeletingIds((prev) => {
        const next = { ...prev };
        delete next[eventId];
        return next;
      });
    }
  }

  function handleLogout() {
    setCurrentUserId(null);
    try {
      sessionStorage.removeItem(SESSION_KEY);
    } catch {
      // Ignore storage access errors during sign-out navigation.
    }
    router.replace("/login");
  }

  const hasActiveFilters =
    selectedCategory !== "All" || searchQuery.trim().length > 0;
  const eventCount = events.length;

  // Keep the 3:4 motivational card fixed at top-right (directly beneath SearchFilterBar)
  // across every search and filter state, including 0 results, while events fill around it.
  const topEvents = events.slice(0, 4);
  const topCount = topEvents.length;
  const bottomEvents = events.slice(4);
  const bottomRemainder = bottomEvents.length % 3;

  return (
    <DashboardShell
      activeRoute={activeNav === "board" ? "board" : "my-events"}
      isSidebarOpen={issidebaropen}
      onSidebarOpenChange={setissidebaropen}
      onBoardClick={() => setActiveNav("board")}
      onMyEventsClick={() => setActiveNav("mine")}
      onLogout={handleLogout}
    >
          {/* Hero section */}
          <header className="relative flex items-center justify-between gap-4 pl-8 pr-0 pt-0 pb-4 overflow-hidden">
            {/* Left: Greeting */}
            <div className="animate-fade-up relative z-10 shrink-0 pt-8">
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
                categories={availableCategories}
                onToggleFilterDrawer={() => {
                  setSearchQuery("");
                  setSelectedCategory("All");
                }}
              />

              {activeNav !== "board" && (
                <div
                  role="tablist"
                  aria-label="My Events view"
                  className="animate-fade-in inline-flex items-center rounded-full border border-[#CCE3D7] bg-white/80 p-1 shadow-[0_2px_8px_rgba(21,56,41,0.04)]"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeNav === "mine"}
                    onClick={() => setActiveNav("mine")}
                    className={`rounded-full px-4 py-1.5 text-xs font-semibold transition cursor-pointer ${
                      activeNav === "mine"
                        ? "bg-[#153829] text-white shadow-xs"
                        : "text-[#3A6351] hover:bg-[#E3F1EA] hover:text-[#153829]"
                    }`}
                  >
                    Created by me
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeNav === "enrolled"}
                    onClick={() => setActiveNav("enrolled")}
                    className={`rounded-full px-4 py-1.5 text-xs font-semibold transition cursor-pointer ${
                      activeNav === "enrolled"
                        ? "bg-[#153829] text-white shadow-xs"
                        : "text-[#3A6351] hover:bg-[#E3F1EA] hover:text-[#153829]"
                    }`}
                  >
                    Enrolled
                  </button>
                </div>
              )}

              {enrollError && (
                <div
                  role="alert"
                  className="animate-fade-in flex items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50/90 px-4 py-2.5 text-xs font-medium text-red-900"
                >
                  <span>{enrollError}</span>
                  <button
                    type="button"
                    aria-label="Dismiss enrollment error"
                    onClick={() => setEnrollError(null)}
                    className="rounded-full px-2 py-0.5 text-red-800 hover:bg-red-100 transition cursor-pointer"
                  >
                    ×
                  </button>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-[1fr_1fr_clamp(300px,25vw,370px)] gap-5">
                {/* Top-left 2-col area beside the pinned RHS portrait card (flattens below xl) */}
                <div className="contents xl:col-span-2 xl:grid xl:grid-cols-2 xl:gap-5">
                  {loadingEvents ? (
                    Array.from({ length: 4 }).map((_, idx) => (
                      <div
                        key={idx}
                        aria-hidden="true"
                        style={{ "--ev-order": idx } as CSSProperties}
                        className="order-[var(--ev-order)] xl:order-none flex min-h-[168px] flex-col justify-between rounded-[22px] border border-[#DCEAE2] bg-white/80 p-5 shadow-[0_2px_12px_rgba(21,56,41,0.04)] animate-pulse"
                      >
                        <div className="h-6 w-24 rounded-full bg-[#DCECE4]" />
                        <div className="my-auto space-y-2.5 py-3">
                          <div className="h-5 w-3/4 rounded-full bg-[#D1E5DA]" />
                          <div className="h-3.5 w-2/3 rounded-full bg-[#E3F1EA]" />
                        </div>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="h-4 w-28 rounded-full bg-[#E3F1EA]" />
                            <div className="h-4 w-14 rounded-full bg-[#E3F1EA]" />
                          </div>
                          <div className="h-8 w-8 rounded-full bg-[#DCECE4]" />
                        </div>
                      </div>
                    ))
                  ) : eventsError ? (
                    <div
                      role="alert"
                      className="xl:col-span-2 flex flex-col items-center justify-center rounded-2xl border border-red-200 bg-red-50/85 p-10 text-center"
                    >
                      <p className="text-sm font-medium text-red-900">
                        {eventsError}
                      </p>
                      <button
                        type="button"
                        onClick={() => setRetryKey((k) => k + 1)}
                        className="mt-3 rounded-full bg-[#153829] px-4 py-1.5 text-xs font-medium text-white hover:bg-[#1E4D39] transition cursor-pointer"
                      >
                        Retry
                      </button>
                    </div>
                  ) : eventCount > 0 ? (
                    topEvents.map((event, idx) => {
                      const spanTwo =
                        topCount <= 2 || (topCount === 3 && idx === 2);

                      return (
                        <div
                          key={event.id}
                          style={
                            {
                              "--ev-order": idx,
                              animationDelay: `${Math.min(idx, 6) * 45}ms`,
                            } as CSSProperties
                          }
                          className={`animate-card-enter flex flex-col order-[var(--ev-order)] xl:order-none [&>article]:flex-1 ${
                            spanTwo ? "xl:col-span-2" : ""
                          }`}
                        >
                          <EventCard
                            event={event}
                            onToggleEnroll={handleToggleEnroll}
                            isEnrolling={Boolean(enrollingIds[event.id])}
                            canDelete={Boolean(
                              currentUserId &&
                                event.creatorId === currentUserId &&
                                !event.isSeeded,
                            )}
                            onDelete={handleDeleteEvent}
                            isDeleting={Boolean(deletingIds[event.id])}
                          />
                        </div>
                      );
                    })
                  ) : (
                    <div className="xl:col-span-2 flex flex-col items-center justify-center rounded-2xl border border-[#CCE3D7] bg-white/80 p-10 text-center">
                      <p className="text-sm font-medium text-[#153829]">
                        {hasActiveFilters
                          ? "No serving opportunities match your search."
                          : activeNav === "mine"
                            ? "You haven't created any events yet."
                            : activeNav === "enrolled"
                              ? "You aren't enrolled in any events yet."
                              : "No serving opportunities are available right now."}
                      </p>
                      {hasActiveFilters && (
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
                      )}
                    </div>
                  )}
                </div>

                {/* Fixed RHS portrait card directly beneath SearchFilterBar */}
                <AddEventCard
                  className="order-[999] xl:order-none xl:col-start-3 xl:row-start-1"
                  onOpenCreateModal={() => setIsCreateOpen(true)}
                />

                {/* Full-width 3-col rows underneath the top band */}
                {!loadingEvents &&
                  !eventsError &&
                  bottomEvents.map((event, idx) => {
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
                        style={
                          {
                            "--ev-order": idx + 4,
                            animationDelay: `${Math.min(idx, 6) * 45}ms`,
                          } as CSSProperties
                        }
                        className={`animate-card-enter flex flex-col order-[var(--ev-order)] xl:order-none [&>article]:flex-1 ${colSpan}`}
                      >
                        <EventCard
                            event={event}
                            onToggleEnroll={handleToggleEnroll}
                            isEnrolling={Boolean(enrollingIds[event.id])}
                            canDelete={Boolean(
                              currentUserId &&
                                event.creatorId === currentUserId &&
                                !event.isSeeded,
                            )}
                            onDelete={handleDeleteEvent}
                            isDeleting={Boolean(deletingIds[event.id])}
                          />
                      </div>
                    );
                  })}
              </div>
            </div>
          </section>

      <CreateEventModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onSubmit={handleCreateEvent}
        categories={availableCategories}
      />
    </DashboardShell>
  );
}

export default function BoardPage() {
  return (
    <Suspense fallback={null}>
      <BoardPageContent />
    </Suspense>
  );
}
