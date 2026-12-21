"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

const SceneBox = dynamic(() => import("./SceneBox"), { ssr: false });

/** A living illustration inside the page. Its code loads only when the section comes near; decorative, so the text beside it must say the same. */
export function LivePanel({ scene, className }: { scene: "autopilot" | "circuit"; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setNear(true), io.disconnect()), { rootMargin: "500px 0px" });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={cn("relative", className)} aria-hidden="true">
      {near && <SceneBox name={scene} />}
    </div>
  );
}
