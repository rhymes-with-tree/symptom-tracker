export const ICONS: Record<string, string> = {
  bolt: 'M13 2L4 14h7l-1 8 9-12h-7l1-8z',
  waves: 'M3 8c2-2 4-2 6 0s4 2 6 0 4-2 6 0 M3 13c2-2 4-2 6 0s4 2 6 0 4-2 6 0',
  joint: 'M7 4a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z M9 8.5l6.5 7 M17 15a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z',
  loop: 'M4 10V8a3 3 0 0 1 3-3h12 M16 2l3 3-3 3 M20 14v2a3 3 0 0 1-3 3H5 M8 22l-3-3 3-3',
  question: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14 M12 17.5v.01',
  heart: 'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z',
  moon: 'M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z',
  sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z M12 2v2 M12 20v2 M4.9 4.9l1.4 1.4 M17.7 17.7l1.4 1.4 M2 12h2 M20 12h2 M4.9 19.1l1.4-1.4 M17.7 6.3l1.4-1.4',
  cloud: 'M7 18a4 4 0 0 1-.5-8A6 6 0 0 1 18 9a4.5 4.5 0 0 1-.5 9z',
  pill: 'M10.5 3.5a5 5 0 0 1 7 7l-7 7a5 5 0 0 1-7-7z M7 7l7 7',
  leaf: 'M5 19C5 10 10 5 20 4c0 10-5 15-14 15z M5 19l7-7',
  ear: 'M7 9a5 5 0 1 1 10 0c0 3-3 4-3 7a3 3 0 0 1-6 0 M10 9a2 2 0 1 1 4 0',
  stomach: 'M9 3v4c0 2-4 3-4 8a6 6 0 0 0 12 0c0-3-2-4-4-4s-2-2-2-4V3',
  calendar: 'M8 2v3 M16 2v3 M3 9h18 M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z M8 14h4v3H8z',
  network: 'M10 12a2 2 0 1 0 4 0 2 2 0 1 0-4 0 M12 10V6 M12 14v4 M10.3 10.8L7 8.5 M13.7 10.8L17 8.5 M10.3 13.2L7 15.5 M13.7 13.2L17 15.5 M10.5 4.5a1.5 1.5 0 1 0 3 0 1.5 1.5 0 1 0-3 0 M10.5 19.5a1.5 1.5 0 1 0 3 0 1.5 1.5 0 1 0-3 0 M4 7.3a1.5 1.5 0 1 0 3 0 1.5 1.5 0 1 0-3 0 M17 7.3a1.5 1.5 0 1 0 3 0 1.5 1.5 0 1 0-3 0 M4 16.7a1.5 1.5 0 1 0 3 0 1.5 1.5 0 1 0-3 0 M17 16.7a1.5 1.5 0 1 0 3 0 1.5 1.5 0 1 0-3 0',
  hand: 'M8 13V5.5a1.5 1.5 0 0 1 3 0V11 M11 10V4.5a1.5 1.5 0 0 1 3 0V11 M14 10.5V6a1.5 1.5 0 0 1 3 0v8a7 7 0 0 1-7 7c-2 0-3.5-.8-5-2.5L3 15.5a1.5 1.5 0 0 1 2.3-2L8 16',
}
/** Icons for My Senses only, kept out of the category icon picker. */
export const SENSE_ICONS: Record<string, string> = {
  eye: 'M2 12s3.5-6.5 10-6.5S22 12 22 12s-3.5 6.5-10 6.5S2 12 2 12z M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
  mouth: 'M3 11c3-3 6-3 9-1.5C15 8 18 8 21 11c-2.5 4.5-6 6-9 6s-6.5-1.5-9-6z M3 11c6 1.5 12 1.5 18 0',
  nose: 'M12 3c-.5 4-2 7-4 10a3 3 0 0 0 2.5 4.5h3A3 3 0 0 0 16 13c-2-3-3.5-6-4-10z M10 17.5c-.5 1.5-1.5 2.5-3 3 M14 17.5c.5 1.5 1.5 2.5 3 3',
  balance: 'M12 3v18 M5 21h14 M4 8h16 M4 8l-2.5 6h5z M20 8l-2.5 6h5z M12 3a1.5 1.5 0 1 0 0 .01',
  body: 'M12 2.5a2 2 0 1 0 0 4 2 2 0 0 0 0-4z M12 7v7 M6 10l6-2 6 2 M12 14l-4 7 M12 14l4 7',
}
/** Icons for My Favorites only. */
export const FAVORITE_ICONS: Record<string, string> = {
  star: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z',
  tv: 'M4 7h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1z M8 3l4 4 4-4',
  music: 'M9 18V5l11-2v13 M6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M17 19a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  food: 'M3 11h18a9 9 0 0 1-18 0z M8 7c0-1.5 1-2 1-3.5 M12 7c0-1.5 1-2 1-3.5 M16 7c0-1.5 1-2 1-3.5',
  film: 'M4 4h16v16H4z M8 4v16 M16 4v16 M4 8h4 M4 12h4 M4 16h4 M16 8h4 M16 12h4 M16 16h4',
}
/** Icons for My Word Support only. */
export const WORD_ICONS: Record<string, string> = {
  speech: 'M4 4h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H10l-5 4v-4H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z M7 8.5h10 M7 12h6',
}
export const ICON_NAMES = Object.keys(ICONS)

export function Icon({ name, size = 24, stroke = 1.75 }: { name: string; size?: number; stroke?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" fill="none" stroke="currentColor"
      stroke-width={stroke} stroke-linecap="round" stroke-linejoin="round">
      <path d={ICONS[name] ?? SENSE_ICONS[name] ?? FAVORITE_ICONS[name] ?? WORD_ICONS[name] ?? ICONS.question} />
    </svg>
  )
}

export const Plus = ({ size = 20 }: { size?: number }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round">
    <path d="M12 5v14M5 12h14" />
  </svg>
)
