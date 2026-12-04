"use client";
import { useState, useEffect } from "react";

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
          className={`fixed z-30 bg-[#164E3B] text-white shadow-xl flex flex-col justify-between transition-all duration-300 ease-in-out overflow-hidden ${
            issidebaropen
              ? "top-0 left-0 h-screen w-56 rounded-none p-5"
              : "top-1/2 -translate-y-1/2 left-4 h-[26rem] w-16 rounded-full p-3 items-center"
          }`}
        >
          {/* Sidebar items go here */}
          
          {/* top content */}
          
        </aside>

        {/* Page content wrapper */}
        <div
          className={`min-h-screen transition-all duration-300 ease-in-out ${
            issidebaropen ? "pl-56" : "pl-0"
          }`}
        >
          {/* Hero section */}
          <header className="px-8 pt-10 pb-6">
            <p className="text-lg text-[#52796a]">Welcome back,</p>
            <h1 className="text-5xl font-semibold tracking-tight">{username}</h1>
            <p className="mt-3 text-lg">Together in service, for His kingdom.</p>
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
