import { activeSocials } from "@/data/site";

const ICON: Record<string, string> = {
  LinkedIn:
    "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z",
  Telegram:
    "M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z",
};

/** Original brand colours; a white shape behind each icon shows through its cut-out sign. */
const COLOR: Record<string, string> = { LinkedIn: "#0A66C2", Telegram: "#26A5E4" };

/** Profile links of the founder, from `site.socials`. */
export function SocialLinks({ className }: { className?: string }) {
  const links = activeSocials();
  if (!links.length) return null;
  return (
    <ul className={className}>
      {links.map((l) => (
        <li key={l.label}>
          <a
            href={l.href}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-11 items-center gap-2.5 rounded-full border border-line-strong bg-bg/60 px-5 text-[0.9375rem] font-medium text-fg transition-colors duration-300 hover:border-fg"
          >
            {ICON[l.label] && (
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden>
                {l.label === "LinkedIn" ? <rect x="2" y="2" width="20" height="20" fill="#fff" /> : <circle cx="12" cy="12" r="11" fill="#fff" />}
                <path d={ICON[l.label]} fill={COLOR[l.label]} />
              </svg>
            )}
            {l.label}
          </a>
        </li>
      ))}
    </ul>
  );
}
