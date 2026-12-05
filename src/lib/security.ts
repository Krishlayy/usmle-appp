/** The account is locked when it records this many anti-cheat violations. */
export const MAX_SECURITY_VIOLATIONS = 5;

export const VIOLATION_TYPES = [
  'copy',
  'cut',
  'paste',
  'context_menu',
  'drag',
  'print',
  'screenshot_key',
  'save_or_source_key',
  'devtools_key',
  'os_key',
  'tab_hidden',
  'window_blur',
] as const;

export type ViolationType = (typeof VIOLATION_TYPES)[number];

export const isViolationType = (v: unknown): v is ViolationType =>
  typeof v === 'string' && (VIOLATION_TYPES as readonly string[]).includes(v);
