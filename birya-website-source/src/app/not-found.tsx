import Link from "next/link";
import { GradientBackground } from "@/components/shaders/GradientBackground";

export default function NotFound() {
  return (
    <section className="relative isolate flex min-h-[92svh] items-center overflow-hidden pt-28">
      <GradientBackground intensity={0.9} eager />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-32 bg-gradient-to-b from-transparent to-bg" />
      <div className="shell relative z-[3]">
        <p className="eyebrow mb-8 text-fg">404 — page not found</p>
        <h1 className="display-xl max-w-[14ch] !text-[clamp(2.75rem,7vw,6.5rem)]">This path leads nowhere.</h1>
        <p className="lede mt-8 max-w-md">The page you were looking for doesn&apos;t exist or has moved.</p>
        <div className="mt-10 flex flex-wrap gap-3 text-[0.9375rem] font-medium">
          <Link href="/" className="rounded-full bg-fg px-5 py-3 text-bg shadow-[var(--shadow-md)] transition-shadow hover:shadow-[var(--shadow-lg)]">
            Back to the homepage
          </Link>
          <Link href="/work" className="rounded-full border border-line-strong bg-elevated/55 px-5 py-3 backdrop-blur-md transition-colors hover:border-fg/40">
            See selected work
          </Link>
        </div>
      </div>
    </section>
  );
}
