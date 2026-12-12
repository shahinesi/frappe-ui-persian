/** @vitest-environment jsdom */
import { afterEach, describe, expect, it } from 'vitest'
import {
  formatDate,
  formatPercentage,
  formatSuffix,
  formatValue,
  getChartFontFamily,
} from './helpers'

afterEach(() => {
  document.documentElement.lang = ''
})

describe('experimental chart date localization', () => {
  it('formats chart dates with the shared Persian calendar for fa locale', () => {
    document.documentElement.lang = 'fa-IR'

    expect(formatDate('2026-10-01', undefined, 'day')).toBe('مهر 9, 1405')
    expect(formatDate('2026-10-01', undefined, 'month')).toBe('مهر, 1405')
    expect(formatDate('2026-10-01', undefined, 'year')).toBe('1405')
    expect(formatDate('2026-10-01', undefined, 'quarter')).toBe(
      'سه‌ماههٔ 3 1405',
    )
  })

  it('keeps Gregorian chart labels in English mode', () => {
    document.documentElement.lang = 'en-US'

    expect(formatDate('2026-10-01', undefined, 'day')).toBe('October 1, 2026')
    expect(formatDate('2026-10-01', undefined, 'month')).toBe('October, 2026')
    expect(formatDate('2026-10-01', undefined, 'year')).toBe('2026')
  })

  it('keeps date-only axis timestamps on the same calendar day across timezones', () => {
    const previousTimezone = process.env.TZ

    try {
      const dateOnlyAxisTimestamp = Date.UTC(2026, 9, 1)
      for (const timezone of ['Asia/Tehran', 'America/Los_Angeles']) {
        process.env.TZ = timezone
        document.documentElement.lang = 'fa-IR'
        expect(formatDate(dateOnlyAxisTimestamp, undefined, 'day')).toBe(
          'مهر 9, 1405',
        )

        document.documentElement.lang = 'en-US'
        expect(formatDate(dateOnlyAxisTimestamp, undefined, 'day')).toBe(
          'October 1, 2026',
        )
      }
    } finally {
      if (previousTimezone === undefined) delete process.env.TZ
      else process.env.TZ = previousTimezone
    }
  })

  it('formats time-grain charts in the requested timezone at a day boundary', () => {
    const utcMidnight = Date.UTC(2026, 9, 1)

    document.documentElement.lang = 'en-US'
    expect(formatDate(utcMidnight, undefined, 'hour', 'Asia/Tehran')).toBe(
      'October 1, 2026 3:00 AM',
    )
    expect(
      formatDate(utcMidnight, undefined, 'hour', 'America/Los_Angeles'),
    ).toBe('September 30, 2026 5:00 PM')

    document.documentElement.lang = 'fa-IR'
    expect(formatDate(utcMidnight, undefined, 'hour', 'Asia/Tehran')).toBe(
      'مهر 9, 1405 03:30',
    )
  })

  it('formats Persian chart values with canonical digits', () => {
    document.documentElement.lang = 'fa-IR'

    expect(formatValue(1250)).toMatch(/1/)
    expect(formatValue(1250).replace(/[^0-9]/g, '')).toBe('1250')
    expect(formatValue(1250)).not.toMatch(/[۰-۹٠-٩]/)
  })

  it('uses the shared Persian chart font and percent suffix by locale', () => {
    document.documentElement.lang = 'fa-IR'
    expect(getChartFontFamily()).toContain('Vazirmatn')
    expect(formatSuffix('%')).toBe('٪')

    document.documentElement.lang = 'en-US'
    expect(getChartFontFamily()).not.toContain('Vazirmatn')
    expect(formatSuffix('%')).toBe('%')
  })
})

describe('experimental chart percentage formatting', () => {
  it('uses the shared Persian percentage formatter with ASCII digits', () => {
    document.documentElement.lang = 'fa-IR'

    const formatted = formatPercentage(12.6)

    expect(formatted).toBe('13%')
    expect(formatted).toMatch(/^[0-9%]+$/)
  })

  it('preserves the English percentage format', () => {
    document.documentElement.lang = 'en-US'

    expect(formatPercentage(12.6)).toBe('13%')
  })
})
