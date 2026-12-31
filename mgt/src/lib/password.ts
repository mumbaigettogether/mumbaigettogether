import argon2 from "argon2";
import { compare, truncates } from "bcryptjs";

export function hashPassword(value: string) {
  return argon2.hash(value, { type: argon2.argon2id });
}

export async function verifyPassword(value: string, stored: string) {
  if (stored.startsWith("$argon2id$")) return argon2.verify(stored, value);
  // Only retain bcrypt for the one-time upgrade of existing credentials.
  return /^\$2[aby]\$/.test(stored) && !truncates(value) && compare(value, stored);
}
