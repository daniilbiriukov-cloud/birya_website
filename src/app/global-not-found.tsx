import type { Metadata } from "next";
import { Shell } from "@/components/layout/Shell";
import { NotFoundView } from "@/views/not-found";

export { viewport } from "@/app/viewport";
export const metadata: Metadata = { title: "404 — BIRYA®" };

/** Every address that matches no page, in any language. */
export default function GlobalNotFound() {
  return (
    <Shell>
      <NotFoundView />
    </Shell>
  );
}
