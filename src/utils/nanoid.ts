/**
 * Minimal nanoid replacement using crypto.randomUUID()
 * Avoids adding the nanoid package dependency.
 */
export function nanoid(): string {
  return crypto.randomUUID().replace(/-/g, "").slice(0, 16);
}
