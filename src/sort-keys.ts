export function sortedKeys(data: Record<string, unknown>): string[] {
  return Object.keys(data).sort((a, b) => a.localeCompare(b))
}
