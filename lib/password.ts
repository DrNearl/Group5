import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from "crypto";
import { promisify } from "util";

const scrypt = promisify(scryptCallback);
const KEY_LENGTH = 64;
export const MIN_PASSWORD_LENGTH = 6;

const DISALLOWED_DEFAULT_PASSWORDS = new Set([
  "admin",
  "admin123",
  "123456",
  "12345678",
  "password",
  "password123",
]);

export function isDisallowedDefaultPassword(password: string): boolean {
  return DISALLOWED_DEFAULT_PASSWORDS.has(password.trim().toLowerCase());
}

export function getNewPasswordError(password: string): string | null {
  if (password.trim().length < MIN_PASSWORD_LENGTH) {
    return `Mật khẩu cần có ít nhất ${MIN_PASSWORD_LENGTH} ký tự.`;
  }
  if (password.length > 128) {
    return "Mật khẩu không được dài quá 128 ký tự.";
  }
  if (isDisallowedDefaultPassword(password)) {
    return "Mật khẩu quá phổ biến; hãy chọn mật khẩu khác.";
  }
  return null;
}

export async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const derivedKey = (await scrypt(password, salt, KEY_LENGTH)) as Buffer;
  return `scrypt$${salt}$${derivedKey.toString("hex")}`;
}

export async function verifyPassword(password: string, storedHash: string) {
  const [algorithm, salt, hashHex, extra] = storedHash.split("$");
  if (algorithm !== "scrypt" || !salt || !hashHex || extra !== undefined || !/^[a-f0-9]{128}$/i.test(hashHex)) {
    return false;
  }

  const expected = Buffer.from(hashHex, "hex");
  const actual = (await scrypt(password, salt, expected.length)) as Buffer;
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}
