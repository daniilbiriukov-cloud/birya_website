/** A key word reversed out of a solid block: black on white in the dark theme, white on black in the light one. */
export function Mark({ children }: { children: React.ReactNode }) {
  return <span className="mark">{children}</span>;
}

/** Headline text with its key word between asterisks: marked("with *understanding* the problem."). */
export const marked = (text: string): React.ReactNode => (text.includes("*") ? text.split("*").map((part, i) => (i % 2 ? <Mark key={i}>{part}</Mark> : part)) : text);
