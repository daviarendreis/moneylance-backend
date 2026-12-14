const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export function isValidUuid(value: unknown): value is string {
  return typeof value === "string" && UUID_REGEX.test(value);
}

export function parseDate(value: unknown) {
  if (typeof value !== "string" || !DATE_REGEX.test(value)) {
    return null;
  }

  const date = new Date(value);
  if (isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) {
    return null;
  }

  return date;
}

export function parseText(value: unknown, maxLength: number) {
  const trimmedValue = typeof value === "string" ? value.trim() : "";

  if (trimmedValue.length === 0 || trimmedValue.length > maxLength) {
    return null;
  }

  return trimmedValue;
}
