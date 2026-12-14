"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { X } from "lucide-react";

export type StripItem = { name: string; active: boolean; munorwi: boolean; period: string };

const KEY = "allview_sub_strip_closed";

export default function SubscriptionStripBar({ items }: { items: StripItem[] }) {
  const [closed, setClosed] = useState(false);
  useEffect(() => {
    if (sessionStorage.getItem(KEY)) setClosed(true);
  }, []);
  if (closed) return null;

  const first = items[0];
  const rest = items.length - 1;
  return (
    <div className="bg-orange-50 border-b border-orange-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex items-center gap-2 text-sm">
        <span className={`shrink-0 px-2 py-0.5 rounded-full text-xs font-semibold text-white ${first.active ? "bg-orange-500" : "bg-gray-500"}`}>
          {first.active ? "청약중" : "청약예정"}
        </span>
        <Link href="/subscription" className="min-w-0 flex-1 truncate text-gray-800 hover:text-orange-600">
          <span className="font-semibold">{first.name}</span>
          {first.munorwi && <span className="text-gray-500"> (무순위)</span>}
          <span className="text-gray-500"> · {first.period}</span>
          {rest > 0 && <span className="text-gray-500"> 외 {rest}건</span>}
          <span className="hidden sm:inline text-orange-600 font-medium"> · 부산 분양정보 보기 →</span>
        </Link>
        <button
          type="button"
          aria-label="분양 알림 닫기"
          onClick={() => { sessionStorage.setItem(KEY, "1"); setClosed(true); }}
          className="shrink-0 p-1 text-gray-400 hover:text-gray-700"
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
}
