import type { Data } from './service.ts'

export function sortedEndpointKeys(data: Data): string[] {
  return Object.keys(data).sort((a, b) => a.localeCompare(b))
}
