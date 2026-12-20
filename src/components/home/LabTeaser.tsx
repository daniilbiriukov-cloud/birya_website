import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { experiments } from "@/data/lab";
import { LabStatusBadge } from "@/components/lab/LabStatusBadge";
import { GradientBackground } from "@/components/shaders/GradientBackground";

export function LabTeaser() {
  return (
    <div className="grid grid-cols-1 overflow-hidden rounded-[1.75rem] border border-line bg-elevated lg:grid-cols-12">
      <div className="relative isolate min-h-[380px] overflow-hidden lg:col-span-6">
        <GradientBackground intensity={1.05} />
        <div className="relative z-[2] flex h-full flex-col justify-between p-8 md:p-12">
          <p className="eyebrow text-fg">BIRYA Lab — research & development</p>
          <div>
            <h3 className="display-lg max-w-[12ch]">Where ideas become experiments.</h3>
            <p className="mt-5 max-w-md text-[1.0625rem] leading-relaxed text-fg2">
              A playground for the technology behind our work — try an AI assistant, explore an integration map, reshape a dashboard or play with generative art.
            </p>
            <Link href="/lab" className="group/l mt-8 inline-flex items-center gap-2 rounded-full bg-fg px-5 py-3 text-[0.9375rem] font-medium text-bg">
              Enter the lab <ArrowUpRight size={16} className="transition-transform group-hover/l:-translate-y-0.5 group-hover/l:translate-x-0.5" />
            </Link>
          </div>
        </div>
      </div>
      <ul className="divide-y divide-line lg:col-span-6">
        {experiments.map((e) => (
          <li key={e.slug}>
            <Link href={`/lab/${e.slug}`} className="group/e flex items-center gap-5 px-6 py-5 transition-colors hover:bg-sunken/60 md:px-8">
              <span className="eyebrow w-16 shrink-0">{e.id.replace("LAB ", "Lab ")}</span>
              <span className="min-w-0 flex-1">
                <span className="block font-medium text-fg">{e.title}</span>
                <span className="mt-0.5 block truncate text-[0.875rem] text-muted">{e.tagline}</span>
              </span>
              <span className="hidden sm:block">
                <LabStatusBadge status={e.status} />
              </span>
              <ArrowUpRight size={16} className="shrink-0 text-subtle transition-all group-hover/e:-translate-y-0.5 group-hover/e:translate-x-0.5 group-hover/e:text-fg" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
