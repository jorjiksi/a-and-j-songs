"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { api } from "@/lib/api";
import { getMe } from "@/lib/auth";
import Stars from "@/components/Stars";
import OrderCard from "@/components/OrderCard";
import BtnPrimary from "@/components/BtnPrimary";

interface Song {
  id: string;
  variant_number: number;
  status: string;
  download_url: string | null;
}

interface Order {
  id: string;
  tariff: number;
  status: string;
  created_at: string;
  purchase: { amount_usd: string; paid_at: string } | null;
  songs: Song[];
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    getMe().then((user) => {
      if (!user) { router.push("/login"); return; }
      api.get<Order[]>("/orders/").then((data) => {
        setOrders(data);
        setLoading(false);
      });
    });
  }, []);

  return (
    <div className="relative min-h-screen">
      <Stars />
      <div className="relative z-10 mx-auto max-w-2xl px-6 py-12">

        <div className="flex items-center justify-between mb-2">
          <h1
            className="text-4xl font-black"
            style={{
              background: "linear-gradient(180deg,#ffffff 0%,#c0d4ff 50%,#7ba4ff 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
              filter: "drop-shadow(0 4px 12px rgba(60,100,255,0.4))",
            }}
          >
            My orders
          </h1>
          <Link href="/create">
            <BtnPrimary>+ Create new</BtnPrimary>
          </Link>
        </div>

        <p className="mb-10 text-sm" style={{ color: "rgba(255,255,255,0.5)" }}>
          Your songs and order history
        </p>

        {loading ? (
          <div className="flex justify-center py-24">
            <div className="w-8 h-8 rounded-full border-2 border-white/20 border-t-white/80 animate-spin" />
          </div>
        ) : orders.length === 0 ? (
          <div
            className="flex flex-col items-center justify-center py-24 rounded-2xl text-center gap-4"
            style={{
              background: "rgba(255,255,255,0.05)",
              border: "1px solid rgba(255,255,255,0.1)",
            }}
          >
            <span className="text-5xl">🎵</span>
            <p className="text-white/50 text-sm">No orders yet.</p>
            <Link href="/create">
              <BtnPrimary>Create your first song</BtnPrimary>
            </Link>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {orders.map((order) => (
              <OrderCard key={order.id} order={order} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
