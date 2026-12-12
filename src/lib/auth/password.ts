import "server-only";
import bcrypt from "bcryptjs";

const ROUNDS = 12;
// Used to keep login timing similar whether or not the account exists.
const DUMMY_HASH = "$2b$12$ydlt99h1oOMroNmg1y67KuVs9sVZPYOGVSz7U.6yYRqj6wj9bKAti";

export function hashPassword(plain: string) {
  return bcrypt.hash(plain, ROUNDS);
}

export async function verifyPassword(plain: string, hash: string | undefined | null) {
  const ok = await bcrypt.compare(plain, hash || DUMMY_HASH);
  return Boolean(hash) && ok;
}

export function passwordProblems(pw: string): string | null {
  if (pw.length < 12) return "Password must be at least 12 characters.";
  if (!/[a-z]/.test(pw) || !/[A-Z]/.test(pw) || !/\d/.test(pw)) return "Use upper and lower case letters and a number.";
  return null;
}
