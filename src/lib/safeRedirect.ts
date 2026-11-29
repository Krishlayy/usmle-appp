/** Returns `value` only if it is a same-origin relative path; otherwise `fallback`. Blocks open redirects. */
export function safeRedirect(value: string | null | undefined, fallback = '/dashboard'): string {
  if (!value || !value.startsWith('/') || value.startsWith('//') || value.includes('\\')) return fallback;
  return value;
}
