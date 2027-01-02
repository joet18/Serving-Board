"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { LayoutDashboard, CalendarDays, Info, LogOut } from "lucide-react";
import {
  ServingBoardLogo,
  NavTabItem,
  SidebarLeafFooter,
} from "../board/components";
import { SESSION_KEY } from "../../lib/api";

export interface DashboardShellProps {
  activeRoute: "board" | "my-events" | "about";
  isSidebarOpen?: boolean;
  onSidebarOpenChange?: (open: boolean) => void;
  onBoardClick?: () => void;
  onMyEventsClick?: () => void;
  onAboutClick?: () => void;
  onLogout?: () => void;
  children: React.ReactNode;
}

export function DashboardShell({
  activeRoute,
  isSidebarOpen,
  onSidebarOpenChange,
  onBoardClick,
  onMyEventsClick,
  onAboutClick,
  onLogout,
  children,
}: DashboardShellProps) {
  const router = useRouter();
  const [internalOpen, setInternalOpen] = useState(false);

  const isOpen = isSidebarOpen ?? internalOpen;

  function setOpen(next: boolean) {
    if (isSidebarOpen === undefined) {
      setInternalOpen(next);
    }
    onSidebarOpenChange?.(next);
  }

  function handleLogout() {
    if (onLogout) {
      onLogout();
      return;
    }
    try {
      sessionStorage.removeItem(SESSION_KEY);
    } catch {
      // Ignore storage access errors during sign-out navigation.
    }
    router.replace("/");
  }

  return (
    <main className="relative min-h-screen overflow-x-hidden bg-gradient-to-br from-[#e8f4ed] via-[#fafffc] to-[#d5ebdf] text-[#123d30]">
      <div className="relative z-10 min-h-screen">
        {/* Sidebar section */}
        <aside
          onMouseEnter={() => setOpen(true)}
          onMouseLeave={() => setOpen(false)}
          className={`fixed z-30 bg-[#164E3B] text-white shadow-xl flex flex-col justify-between transition-all duration-300 ease-in-out overflow-hidden ${
            isOpen
              ? "top-0 left-0 h-screen w-56 rounded-none p-5"
              : "top-1/2 -translate-y-1/2 left-4 h-[24rem] w-16 rounded-full p-3"
          }`}
        >
          {/* TOP SECTION: Logo and navigation */}
          <div className="w-full flex flex-col items-center">
            <ServingBoardLogo
              showText={isOpen}
              variant="light"
              width={isOpen ? 70 : 32}
              height={isOpen ? 68 : 32}
            />

            <nav
              aria-label="Primary navigation"
              className="w-full flex flex-col gap-3 mt-10"
            >
              <NavTabItem
                label="Board"
                icon={<LayoutDashboard size={20} />}
                active={activeRoute === "board"}
                showLabel={isOpen}
                onClick={onBoardClick ?? (() => router.push("/board"))}
              />

              <NavTabItem
                label="My Events"
                icon={<CalendarDays size={20} />}
                active={activeRoute === "my-events"}
                showLabel={isOpen}
                onClick={
                  onMyEventsClick ??
                  (() => router.push("/board?view=my-events"))
                }
              />

              <NavTabItem
                label="About"
                icon={<Info size={20} />}
                active={activeRoute === "about"}
                showLabel={isOpen}
                onClick={onAboutClick ?? (() => router.push("/about"))}
              />
            </nav>
          </div>

          {/* MIDDLE SECTION: Logout */}
          <div className="w-full">
            {isOpen && <div className="border-t border-white/20 mb-6 mx-3" />}

            <NavTabItem
              label="Logout"
              icon={<LogOut size={20} />}
              showLabel={isOpen}
              onClick={handleLogout}
            />
          </div>

          {/* BOTTOM SECTION: Decoration and message */}
          <SidebarLeafFooter issidebaropen={isOpen} />
        </aside>

        {/* Page content wrapper */}
        <div
          className={`min-h-screen transition-all duration-300 ease-in-out ${
            isOpen ? "pl-56" : "pl-0"
          }`}
        >
          {children}
        </div>
      </div>
    </main>
  );
}
