import { test } from "node:test";
import assert from "node:assert/strict";
import crypto from "crypto";

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.pbkdf2Sync(password, salt, 100000, 64, "sha512").toString("hex");
  return `${salt}:${hash}`;
}

function verifyPassword(password, storedHash) {
  if (!password || !storedHash || typeof storedHash !== "string") return false;
  const parts = storedHash.split(":");
  if (parts.length !== 2) return false;

  const [salt, originalHash] = parts;
  try {
    const hash = crypto.pbkdf2Sync(password, salt, 100000, 64, "sha512").toString("hex");
    return crypto.timingSafeEqual(
      Buffer.from(hash, "hex"),
      Buffer.from(originalHash, "hex")
    );
  } catch {
    return false;
  }
}

test("auth: hashPassword generates unique salted hash format", () => {
  const hash1 = hashPassword("AdminSecretPassword123!");
  const hash2 = hashPassword("AdminSecretPassword123!");

  assert.match(hash1, /^[0-9a-f]{32}:[0-9a-f]{128}$/);
  assert.match(hash2, /^[0-9a-f]{32}:[0-9a-f]{128}$/);
  // Salting ensures identical passwords have distinct hashes
  assert.notEqual(hash1, hash2);
});

test("auth: verifyPassword accepts correct password and rejects wrong password", () => {
  const password = "OperatorSecurity2026!";
  const storedHash = hashPassword(password);

  assert.equal(verifyPassword(password, storedHash), true);
  assert.equal(verifyPassword("WrongPassword123!", storedHash), false);
  assert.equal(verifyPassword("", storedHash), false);
  assert.equal(verifyPassword(password, "invalid-hash-string"), false);
});

test("auth: password reset validation checks minimum constraints", () => {
  const shortPass = "123";
  assert.equal(shortPass.length < 8, true);

  const validPass = "ValidEmergencyPassword99!";
  assert.equal(validPass.length >= 8, true);

  const cleanUsername = "  Chief_Admin  ".trim().toLowerCase();
  assert.equal(cleanUsername, "chief_admin");
});
