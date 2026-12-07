import Link from "next/link"
import type { Spot } from "@/lib/spots"

/** A row of links to spot pages, e.g. on area and category pages. */
export const SpotChips = ({
  spots,
  label,
  suffix = "のイベント",
}: {
  spots: Spot[]
  label: string
  suffix?: string
}) =>
  spots.length === 0 ? null : (
    <nav className="chips chips--spots" aria-label={label}>
      <span className="chips__label">{label}</span>
      {spots.map((s) => (
        <Link key={s.id} href={`/spots/${s.id}/`} className="chip">
          {s.shortName}
          {suffix}
        </Link>
      ))}
    </nav>
  )
