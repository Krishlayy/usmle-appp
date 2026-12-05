/**
 * Every signed-in user may open every question bank, so Stripe checkout is not needed.
 * Set to false to restore purchase gating (admins always have full access).
 */
export const ALL_BANKS_UNLOCKED = true;

export const isStaffRole = (role?: string | null) => role === 'ADMIN' || role === 'SUPERADMIN';

/** True when this user can open every bank without a purchase. */
export const canOpenAllBanks = (role?: string | null) => ALL_BANKS_UNLOCKED || isStaffRole(role);
