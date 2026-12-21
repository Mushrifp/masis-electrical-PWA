// Accept ISO dates from the picker and dates previously typed into Particulars.
export function toDateInputValue(value: string): string {
  const trimmed = value.trim()
  const legacy = trimmed.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/)
  const iso = legacy
    ? `${legacy[3]}-${legacy[2].padStart(2, '0')}-${legacy[1].padStart(2, '0')}`
    : trimmed

  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso) || iso.startsWith('0000')) return ''

  const parsed = new Date(`${iso}T00:00:00Z`)
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== iso) return ''

  return iso
}

export function formatExpenseDate(value: string): string {
  const iso = toDateInputValue(value)
  // Keep older free-text entries visible until their owner selects a date.
  return iso ? iso.split('-').reverse().join('/') : value
}
