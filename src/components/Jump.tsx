"use client";
import { useEffect, useState } from "react";
import { ArrowUp, ArrowDown } from "lucide-react";
export function Jump({
  to,
  children,
  className,
}: {
  to: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      className={className}
      onClick={() => {
        const target = document.getElementById(to);
        target?.focus({ preventScroll: true });
        target?.scrollIntoView({ block: "start" });
      }}
    >
      {children}
    </button>
  );
}
export function Dock({ summary, ready }: { summary: string; ready: boolean }) {
  const [past, setPast] = useState(false);
  useEffect(() => {
    const result = document.getElementById("result");
    if (!result) return;
    const track = () =>
      setPast(result.getBoundingClientRect().top <= window.innerHeight * 0.4);
    track();
    window.addEventListener("scroll", track, { passive: true });
    window.addEventListener("resize", track);
    const resize = new ResizeObserver(track);
    resize.observe(document.body);
    return () => {
      window.removeEventListener("scroll", track);
      window.removeEventListener("resize", track);
      resize.disconnect();
    };
  }, []);
  const back = past || !ready;
  return (
    <Jump className="dock" to={back ? "settings" : "result"}>
      {summary}
      <span>
        {back ? (
          <>
            条件を変更 <ArrowUp size={16} />
          </>
        ) : (
          <>
            結果を見る <ArrowDown size={16} />
          </>
        )}
      </span>
    </Jump>
  );
}
