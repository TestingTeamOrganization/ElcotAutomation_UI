/**
 * @param prefix text before the unique number, e.g. "AUTOPO"
 * @returns prefix + current timestamp, unique for every run
 */
export function uniqueValue(prefix: string): string {
  return `${prefix}${Date.now()}`;
}