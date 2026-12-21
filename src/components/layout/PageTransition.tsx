"use client";

import { usePathname } from "next/navigation";
import { ViewTransition } from "react";

/** Every page change: the old page leaves, the new one rises, while backdrop and header stay (styles in globals.css). */
export function PageTransition({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition key={usePathname()} enter="page" exit="page" default="none">
      <div>{children}</div>
    </ViewTransition>
  );
}
