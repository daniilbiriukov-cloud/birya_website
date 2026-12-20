/**
 * Global, editable site configuration.
 * Contact details and social links live here — change them in one place.
 */
export const site = {
  name: "BIRYA",
  tagline: "Engineering intelligence into business.",
  altHeadline: "Complex systems. Intelligent solutions.",
  statement: "Built around systems. Driven by intelligence. Designed for impact.",
  intro:
    "We connect enterprise systems, transform business data and build intelligent solutions that make complex operations simpler.",
  description:
    "BIRYA® is an independent technology engineering and AI consultancy. We connect enterprise systems, transform business data and build intelligent solutions that make complex operations simpler.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://birya.dev",
  /** Proposed placeholder address — replace when the domain mailbox is live. */
  email: "hello@birya.dev",
  location: "Based in Europe, working worldwide",
  availability: "Taking on select projects for 2027",
  founder: {
    name: "Daniil Biriukov",
    role: "Founder & Technology Architect",
    /**
     * Path to the founder portrait in /public, e.g. "/images/daniil-biriukov.jpg".
     * Leave null to show the designed placeholder frame.
     */
    portrait: "/images/daniil-biriukov.jpg" as string | null,
    /** Small square crop used for author bylines. */
    avatar: "/images/daniil-biriukov-avatar.jpg" as string | null,
  },
  /** Add profile URLs to show them in the header menu, contact section and footer. Empty entries are hidden. */
  socials: [
    { label: "LinkedIn", href: "" },
    { label: "GitHub", href: "" },
  ] as Array<{ label: string; href: string }>,
} as const;

export const navigation = [
  { label: "Solutions", href: "/solutions", section: "solutions" },
  { label: "Selected Work", href: "/work", section: "work" },
  { label: "About", href: "/about", section: "about" },
  { label: "Journal", href: "/journal", section: "journal" },
  { label: "Lab", href: "/lab", section: "lab" },
] as const;

export const activeSocials = () => site.socials.filter((s) => s.href.trim().length > 0);
