import Link from "next/link"
import type { PageLink } from "@/lib/links"

/** A labelled row of links to related landing pages. */
export const LinkChips = ({
  links,
  label,
}: {
  links: PageLink[]
  label: string
}) =>
  links.length === 0 ? null : (
    <nav className="chips chips--spots" aria-label={label}>
      <span className="chips__label">{label}</span>
      {links.map((l) => (
        <Link key={l.href} href={l.href} className="chip">
          {l.label}
        </Link>
      ))}
    </nav>
  )
