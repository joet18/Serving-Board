"use client";
import { Suspense, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { API_BASE_URL, SESSION_KEY } from "../../lib/api";
function WalkingChrist({ size = 64 }: { size?: number }) {
  return (
    <div
      className="mx-auto mb-3 inline-block"
      style={{ width: size, height: size }}
      role="img"
      aria-label="Christ walking while carrying the cross"
    >
      <svg
        viewBox="40 28 112 116"
        className="block h-full w-full overflow-visible"
        xmlns="http://www.w3.org/2000/svg"
      >
        {[0, 0.4, 0.8].map((d) => (
          <circle
            key={d}
            cx="52"
            cy="136"
            r="3"
            fill="#D8BE94"
            className="ct-dust"
            style={{ animationDelay: `${d}s` }}
          />
        ))}
        <g className="ct-a ct-bob" style={{ transformOrigin: "110px 139px" }}>
          <g
            className="ct-a ct-thigh"
            style={{ transformOrigin: "110px 92px", animationDelay: "-0.6s" }}
          >
            <path
              d="M110 92V113"
              stroke="#5A3B28"
              strokeWidth="8"
              strokeLinecap="round"
            />
            <g
              className="ct-a ct-shin"
              style={{
                transformOrigin: "110px 113px",
                animationDelay: "-0.6s",
              }}
            >
              <path
                d="M110 113V133"
                stroke="#5A3B28"
                strokeWidth="7"
                strokeLinecap="round"
              />
              <path
                d="M108 136h11"
                stroke="#3E281A"
                strokeWidth="4"
                strokeLinecap="round"
              />
            </g>
          </g>
          <g
            className="ct-a ct-thigh"
            style={{ transformOrigin: "110px 92px" }}
          >
            <path
              d="M110 92V113"
              stroke="#7A5338"
              strokeWidth="8"
              strokeLinecap="round"
            />
            <g
              className="ct-a ct-shin"
              style={{ transformOrigin: "110px 113px" }}
            >
              <path
                d="M110 113V133"
                stroke="#C68A59"
                strokeWidth="6"
                strokeLinecap="round"
              />
              <path
                d="M108 136h11"
                stroke="#4A3020"
                strokeWidth="4"
                strokeLinecap="round"
              />
            </g>
          </g>
          <g
            className="ct-a ct-cross"
            style={{ transformOrigin: "126px 51px" }}
          >
            <path
              d="M140 36L50 136"
              stroke="#5E4128"
              strokeWidth="7"
              strokeLinecap="round"
            />
            <path
              d="M110 36L143 66"
              stroke="#6F4E31"
              strokeWidth="6"
              strokeLinecap="round"
            />
            <path
              d="M140 36L50 136"
              stroke="#8A6540"
              strokeWidth="1.5"
              strokeLinecap="round"
              opacity=".6"
            />
          </g>
          <g className="ct-a ct-lean" style={{ transformOrigin: "110px 92px" }}>
            <g
              className="ct-a ct-robe"
              style={{ transformOrigin: "112px 60px" }}
            >
              <path
                d="M104 56C110 52 120 53 124 58L128 84 124 110H98L100 84Z"
                fill="#F4F0E7"
              />
              <path
                d="M104 56C110 52 120 53 124 58L123 66C116 62 109 62 103 66Z"
                fill="#8B2E2E"
              />
              <path d="M100 84H126" stroke="#8B2E2E" strokeWidth="3" />
              <path
                d="M104 70L108 108M116 68L116 108"
                stroke="#D9D2C0"
                strokeWidth="1.2"
                opacity=".7"
              />
            </g>
            <path
              d="M114 60Q122 68 125 54"
              stroke="#C68A59"
              strokeWidth="5"
              strokeLinecap="round"
              fill="none"
            />
            <circle cx="125" cy="53" r="3" fill="#C68A59" />
            <g
              className="ct-a ct-head"
              style={{ transformOrigin: "115px 54px" }}
            >
              <circle cx="118" cy="46" r="7.5" fill="#C68A59" />
              <path
                d="M110 46C111 36 126 36 127 46L124 58C122 54 121 50 121 47 117 49 113 48 110 46Z"
                fill="#5A3B28"
              />
              <path
                d="M113 50C114 58 123 58 125 50 121 54 117 54 113 50Z"
                fill="#5A3B28"
              />
              <path
                d="M110 41Q118 36 126 41"
                stroke="#3E2A18"
                strokeWidth="1.6"
                fill="none"
                strokeLinecap="round"
                strokeDasharray="2 1.2"
              />
            </g>
          </g>
        </g>
      </svg>
      <style>{`
        .ct-a { transform-box: view-box; }
        @keyframes ct-thigh { 0%,100% { transform: rotate(-24deg); } 50% { transform: rotate(20deg); } }
        @keyframes ct-shin { 0% { transform: rotate(2deg); } 35% { transform: rotate(6deg); } 55% { transform: rotate(42deg); } 75% { transform: rotate(28deg); } 100% { transform: rotate(2deg); } }
        .ct-thigh { animation: ct-thigh 1.2s ease-in-out infinite; } .ct-shin { animation: ct-shin 1.2s ease-in-out infinite; }
        @keyframes ct-bob { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-2px); } } .ct-bob { animation: ct-bob .6s ease-in-out infinite; }
        @keyframes ct-lean { 0%,100% { transform: rotate(7deg); } 50% { transform: rotate(10deg); } } .ct-lean { animation: ct-lean 1.2s ease-in-out infinite; }
        @keyframes ct-head { 0%,100% { transform: rotate(8deg); } 50% { transform: rotate(13deg); } } .ct-head { animation: ct-head 1.2s ease-in-out infinite; }
        @keyframes ct-robe { 0%,100% { transform: skewX(-3deg); } 50% { transform: skewX(4deg); } } .ct-robe { animation: ct-robe 1.2s ease-in-out infinite; }
        @keyframes ct-cross { 0%,100% { transform: rotate(-1.5deg); } 50% { transform: rotate(1.5deg); } } .ct-cross { animation: ct-cross 1.2s ease-in-out infinite; }
        @keyframes ct-dust { 0% { transform: translate(0,0) scale(.5); opacity: .55; } 100% { transform: translate(-26px,-10px) scale(2.4); opacity: 0; } } .ct-dust { animation: ct-dust 1.2s ease-out infinite; opacity: 0; }
        @media (prefers-reduced-motion: reduce) { .ct-a, .ct-dust { animation: none !important; } }
      `}</style>
    </div>
  );
}

function LoginCard({ initialSignUp }: { initialSignUp: boolean }) {
  const router = useRouter();
  const [isSignUp, setIsSignUp] = useState(initialSignUp);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isSubmittingRef = useRef(false);
  function switchMode(signUp: boolean) {
    if (isSubmittingRef.current) return;
    setIsSignUp(signUp);
    setUsername("");
    setPassword("");
    setError("");
    setSuccess("");
  }
  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (isSubmittingRef.current) return;
    setError("");
    setSuccess("");
    const trimmedUsername = username.trim();
    if (!trimmedUsername || !password.trim()) {
      setError("Please fill in all fields");
      return;
    }
    const url = isSignUp
      ? `${API_BASE_URL}/api/users`
      : `${API_BASE_URL}/api/users/login`;
    isSubmittingRef.current = true;
    setIsSubmitting(true);
    try {
      const responce = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: trimmedUsername, password }),
      });
      const data = await responce.json().catch(() => null);
      if (!responce.ok) {
        setError(data?.mssg || "Something went wrong refresh!!");
        return;
      }

      if (isSignUp) {
        setError("");
        setSuccess("Account created successfully you can log in!!");
        setIsSignUp(false);
        setUsername("");
        setPassword("");
        return;
      }
      if (!data?.token) {
        setError("No auth token was returned");
        return;
      }
      try {
        sessionStorage.setItem(
          SESSION_KEY,
          JSON.stringify({ username: trimmedUsername, token: data.token }),
        );
      } catch (storageErr) {
        console.error("Session storage error:", storageErr);
        setError(
          "Signed in, but could not save your session. Check browser storage settings and try again.",
        );
        return;
      }
      router.replace("/board");
    } catch (err) {
      console.error(`Authentication error:`, err);
      setError("Unable to reach server refresh and try again!!");
      return;
    } finally {
      isSubmittingRef.current = false;
      setIsSubmitting(false);
    }
  }
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-transparent px-4 py-8">
      {/* Heading */}
      <header className="animate-fade-up mb-5 text-center">
        <WalkingChrist />

        <h1 className="text-3xl font-bold text-[#123d30]">Serve</h1>
        <p className="mt-2 text-sm text-[#52796a]">
          {isSignUp
            ? "Sign up to help on Sunday's"
            : "Sign in to access your account"}
        </p>
      </header>

      {/* Login card */}
      <section className="animate-modal-pop w-full max-w-sm rounded-3xl border border-[#DCEAE2] bg-white/80 p-6 shadow-[0_18px_42px_-12px_rgba(21,56,41,0.12)] backdrop-blur-md">
        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          <div className="flex rounded-lg bg-[#E3F1EA]/90 p-1">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => {
                switchMode(false);
              }}
              className={`flex-1 rounded-md py-2 transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-60 ${
                !isSignUp
                  ? "bg-white font-semibold text-[#164E3B] shadow-sm"
                  : "text-[#4C6B5D]"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => {
                switchMode(true);
              }}
              className={`flex-1 rounded-md py-2 transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-60 ${
                isSignUp
                  ? "bg-white font-semibold text-[#164E3B] shadow-sm"
                  : "text-[#4C6B5D]"
              }`}
            >
              Sign up
            </button>
          </div>
          <input
            type="text"
            placeholder={isSignUp ? "Create Username" : "Username"}
            disabled={isSubmitting}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full rounded-lg border border-[#DCEAE2] bg-white/90 px-3 py-3 text-[#123d30] outline-none transition-colors placeholder:text-[#52796a]/65 focus:border-[#164E3B] focus:ring-2 focus:ring-[#164E3B]/20 disabled:cursor-not-allowed disabled:opacity-60"
          />
          <input
            type="password"
            placeholder={isSignUp ? "Create Password" : "Password"}
            disabled={isSubmitting}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-lg border border-[#DCEAE2] bg-white/90 px-3 py-3 text-[#123d30] outline-none transition-colors placeholder:text-[#52796a]/65 focus:border-[#164E3B] focus:ring-2 focus:ring-[#164E3B]/20 disabled:cursor-not-allowed disabled:opacity-60"
          />
          {error && (
            <p className="flex items-center gap-2 text-sm text-red-500">
              <span
                aria-hidden="true"
                className="inline-block animate-bounce text-lg"
              >
                ✝️
              </span>
              {error}
            </p>
          )}
          {success && (
            <p className="flex items-center gap-2 text-sm text-teal-800">
              <span aria-hidden="true" className="inline-block text-lg">
                ✝️
              </span>
              {success}
            </p>
          )}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-lg bg-[#164E3B] py-3 font-semibold text-white transition-all duration-200 hover:bg-[#1e4d39] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting
              ? isSignUp
                ? "Creating Account..."
                : "Signing In..."
              : isSignUp
                ? "Create Account"
                : "Login"}
          </button>
        </form>
      </section>
    </main>
  );
}

function LoginContent() {
  const searchParams = useSearchParams();
  const initialSignUp = searchParams.get("mode") === "signup";
  return (
    <LoginCard
      key={initialSignUp ? "signup" : "signin"}
      initialSignUp={initialSignUp}
    />
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginContent />
    </Suspense>
  );
}
