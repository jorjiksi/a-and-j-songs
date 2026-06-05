"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { getMe, logout, type User } from "@/lib/auth";

export default function Navbar() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    getMe().then((u) => { setUser(u); setLoading(false); });
  }, []);

  async function handleLogout() {
    await logout();
    setUser(null);
    router.push("/");
    router.refresh();
  }

  return (
    <nav className="relative z-10 flex items-center justify-between px-8 py-4">
      {/* Home icon instead of text logo */}
      <Link href="/" title="Home">
        <span style={{
          fontSize: "28px",
          filter: "drop-shadow(0 2px 4px rgba(20,50,160,0.5)) drop-shadow(0 4px 8px rgba(60,100,255,0.3))",
          display: "inline-block",
          transition: "transform 0.15s",
        }}
        onMouseOver={e => (e.currentTarget.style.transform = "translateY(-2px)")}
        onMouseOut={e => (e.currentTarget.style.transform = "translateY(0)")}
        >
          🏠
        </span>
      </Link>

      <div className="flex items-center gap-6">
        <Link href="/catalog"
          className="font-semibold transition-colors"
          style={{ color: "rgba(255,255,255,0.85)", fontSize: "16px" }}
        >
          Catalog
        </Link>
        <Link href="/create"
          className="font-semibold transition-colors"
          style={{ color: "rgba(255,255,255,0.85)", fontSize: "16px" }}
        >
          Create
        </Link>

        {!loading && (
          <>
            {user ? (
              <div className="flex items-center gap-4">
                <Link href="/orders"
                  className="font-semibold"
                  style={{ color: "rgba(255,255,255,0.85)", fontSize: "16px" }}
                >
                  My orders
                </Link>
                <span style={{ color: "rgba(255,255,255,0.3)" }}>|</span>
                <span style={{ color: "rgba(255,255,255,0.7)", fontSize: "15px" }}>{user.name || user.email}</span>
                <button onClick={handleLogout}
                  className="font-semibold rounded-full px-5 py-1.5 backdrop-blur-sm transition-colors hover:bg-white/20"
                  style={{
                    fontSize: "16px",
                    border: "1.5px solid rgba(255,255,255,0.35)",
                    background: "rgba(255,255,255,0.08)",
                    color: "white",
                  }}
                >
                  Logout
                </button>
              </div>
            ) : (
              <Link href="/login"
                className="font-semibold rounded-full px-5 py-1.5 backdrop-blur-sm transition-colors hover:bg-white/20"
                style={{
                  fontSize: "16px",
                  border: "1.5px solid rgba(255,255,255,0.35)",
                  background: "rgba(255,255,255,0.08)",
                  color: "white",
                }}
              >
                Login
              </Link>
            )}
          </>
        )}
      </div>
    </nav>
  );
}
