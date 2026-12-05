"use client";
import { useState, useEffect } from "react";
import { ServingBoardLogo, NavTabItem , SidebarLeafFooter, } from "./components";
import { HeaderChurchBackdrop} from "../components/HeaderChurchBackdrop";
import { LayoutDashboard, CalendarDays, ClipboardList , Info,LogOut } from "lucide-react";
export default function BoardPage() {
  const [username, setusername] = useState("");
  const [issidebaropen, setissidebaropen] = useState(false);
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
    <h1 className="text-5xl font-semibold tracking-tight">{username}</h1>
    <p className="mt-3 text-lg">Together in service, for His kingdom.</p>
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
            className={`px-8 transition-all duration-300 ease-in-out ${
              issidebaropen ? "pl-8" : "pl-24"
            }`}
          >
            {/* Search, filters and event cards will go here */}
          </section>
        </div>
      </div>
    </main>
  );
}
