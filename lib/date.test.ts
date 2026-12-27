import { describe, expect, it } from "vitest"
import {
  addDays,
  addMonths,
  formatMonth,
  isMonthKey,
  monthRange,
  newYearSeason,
  daysBetween,
  formatLongDate,
  formatPeriod,
  formatShortDate,
  todayJst,
  weekendRange,
} from "./date"

describe("todayJst", () => {
  it("uses Japan time, not UTC", () => {
    // 2026-11-04 16:00 UTC is already 11/5 01:00 in Tokyo.
    expect(todayJst(new Date("2026-11-04T16:00:00Z"))).toBe("2026-11-05")
  })
})

describe("addDays / daysBetween", () => {
  it("crosses month and year boundaries", () => {
    expect(addDays("2026-11-30", 1)).toBe("2026-12-01")
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01")
    expect(daysBetween("2026-11-04", "2026-11-10")).toBe(6)
  })
})

describe("formatting", () => {
  it("adds Japanese weekdays", () => {
    expect(formatShortDate("2026-11-07")).toBe("11/7（土）")
    expect(formatLongDate("2026-11-01")).toBe("2026年11月1日（日）")
  })

  it("formats periods", () => {
    expect(formatPeriod("2026-11-14", "2026-11-14")).toBe("11/14（土）")
    expect(formatPeriod("2026-11-07", "2026-11-08")).toBe(
      "11/7（土）〜11/8（日）"
    )
    expect(formatPeriod("2026-11-13")).toBe("11/13（金）〜")
    expect(formatPeriod("2026-11-14", "2027-01-31")).toBe(
      "11/14（土）〜2027/1/31（日）"
    )
  })
})

describe("weekendRange", () => {
  it("returns the coming weekend on a weekday", () => {
    expect(weekendRange("2026-11-04")).toEqual({
      start: "2026-11-07",
      end: "2026-11-08",
    })
  })

  it("returns the current weekend on Saturday and Sunday", () => {
    expect(weekendRange("2026-11-07")).toEqual({
      start: "2026-11-07",
      end: "2026-11-08",
    })
    expect(weekendRange("2026-11-08")).toEqual({
      start: "2026-11-07",
      end: "2026-11-08",
    })
  })
})

describe("month helpers", () => {
  it("returns the first and last day of a month", () => {
    expect(monthRange("2026-02")).toEqual({
      start: "2026-02-01",
      end: "2026-02-28",
    })
    expect(monthRange("2028-02").end).toBe("2028-02-29")
  })

  it("moves across year boundaries", () => {
    expect(addMonths("2026-12", 1)).toBe("2027-01")
    expect(addMonths("2026-01", -1)).toBe("2025-12")
  })

  it("formats and validates month keys", () => {
    expect(formatMonth("2026-11")).toBe("2026年11月")
    expect(isMonthKey("2026-11")).toBe(true)
    expect(isMonthKey("2026-13")).toBe(false)
  })
})

describe("newYearSeason", () => {
  it("runs from Dec 26 through 成人の日", () => {
    expect(newYearSeason("2026-12-27")).toEqual({
      start: "2026-12-26",
      end: "2027-01-11",
      newYear: 2027,
    })
    expect(newYearSeason("2027-01-11").end).toBe("2027-01-11")
  })

  it("looks ahead to the next season once 成人の日 has passed", () => {
    expect(newYearSeason("2027-01-12")).toEqual({
      start: "2027-12-26",
      end: "2028-01-10",
      newYear: 2028,
    })
  })
})
