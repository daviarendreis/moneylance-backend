import { parseMonth } from "../shared/validators.js"

export function getCurrentMonth() {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit"
  }).formatToParts(new Date())

  const year = parts.find(p => p.type === "year")?.value
  const month = parts.find(p => p.type === "month")?.value

  const parsedMonth = parseMonth(`${year}-${month}`)
  if (!parsedMonth) throw new Error("Could not compute current month")
  return parsedMonth
}