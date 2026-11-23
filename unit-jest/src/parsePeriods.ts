// Copied from heliofi_frontend src/pages/quoting/project/parsePeriods.ts.
// Only change: BillPeriodPayload is declared here instead of imported from src/types.
export interface BillPeriodPayload {
  start_date: string
  end_date: string
  kwh: string
  billed_mxn?: string | null
}

export type PeriodErrorCode = 'startDate' | 'endDate' | 'kwh' | 'billed' | 'tooMany'

export interface PeriodError {
  row: number
  code: PeriodErrorCode
}

export interface ParsedPeriods {
  rows: BillPeriodPayload[]
  errors: PeriodError[]
}

function splitCsv(line: string): string[] {
  const cells: string[] = []
  let cell = ''
  let quoted = false

  for (let index = 0; index < line.length; index += 1) {
    const character = line[index]
    if (character === '"') {
      if (quoted && line[index + 1] === '"') {
        cell += '"'
        index += 1
      } else {
        quoted = !quoted
      }
    } else if (character === ',' && !quoted) {
      cells.push(cell.trim())
      cell = ''
    } else {
      cell += character
    }
  }

  cells.push(cell.trim())
  return cells
}

function validDate(year: number, month: number, day: number): boolean {
  const date = new Date(Date.UTC(year, month - 1, day))
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
}

function normalizeDate(value: string): string | null {
  const trimmed = value.trim()
  const iso = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})$/)
  if (iso) return validDate(Number(iso[1]), Number(iso[2]), Number(iso[3])) ? trimmed : null
  const match = trimmed.match(/^(\d{2})\/(\d{2})\/(\d{4})$/)
  if (!match || !validDate(Number(match[3]), Number(match[2]), Number(match[1]))) return null
  return `${match[3]}-${match[2]}-${match[1]}`
}

export function normalizeDecimal(value: string): string | null {
  const trimmed = value.trim()
  if (/^\d{1,3}(?:\.\d{3})+,\d+$/.test(trimmed)) return null
  const cleaned = trimmed.replace(/^(?:MXN(?:\s+|$)|\$\s*)/i, '').replace(/,/g, '')
  if (!/^\d+(?:\.\d+)?$/.test(cleaned)) return null
  return cleaned
}

export function parsePeriods(input: string): ParsedPeriods {
  const rows: BillPeriodPayload[] = []
  const errors: PeriodError[] = []
  const lines = input.split(/\r?\n/).filter((line) => line.trim())
  if (lines.length > 12) return { rows: [], errors: [{ row: 13, code: 'tooMany' }] }

  lines.forEach((line, index) => {
    const cells = line.includes('\t') ? line.split('\t').map((cell) => cell.trim()) : splitCsv(line)
    const [start, end, kwh, billed] = cells
    const start_date = start ? normalizeDate(start) : null
    const end_date = end ? normalizeDate(end) : null
    const normalizedKwh = kwh ? normalizeDecimal(kwh) : null
    const billed_mxn = billed ? normalizeDecimal(billed) : null
    const row = index + 1

    if (!start_date) {
      errors.push({ row, code: 'startDate' })
    } else if (!end_date) {
      errors.push({ row, code: 'endDate' })
    } else if (!normalizedKwh) {
      errors.push({ row, code: 'kwh' })
    } else if (!billed_mxn) {
      errors.push({ row, code: 'billed' })
    } else {
      rows.push({ start_date, end_date, kwh: normalizedKwh, billed_mxn })
    }
  })

  return { rows, errors }
}
