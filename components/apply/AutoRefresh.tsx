"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export function AutoRefresh() {
  const router = useRouter();
  const [secondsAgo, setSecondsAgo] = useState(0);

  useEffect(() => {
    const refreshInterval = setInterval(() => {
      router.refresh();
      setSecondsAgo(0);
    }, 30000);

    const tickInterval = setInterval(() => {
      setSecondsAgo((s) => s + 1);
    }, 1000);

    return () => {
      clearInterval(refreshInterval);
      clearInterval(tickInterval);
    };
  }, [router]);

  return (
    <p className="mb-4 text-right text-xs text-[#94A3B8]">
      Last updated: {secondsAgo < 5 ? "just now" : `${secondsAgo} seconds ago`}
    </p>
  );
}
