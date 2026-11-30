import crypto from "crypto";
import { prisma } from "@/lib/prisma";

export { SESSION_COOKIE_NAME, signSessionToken, verifySessionToken } from "./session";

/**
 * Secure password hashing using PBKDF2 with SHA-512 and a cryptographic salt.
 */
export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.pbkdf2Sync(password, salt, 100000, 64, "sha512").toString("hex");
  return `${salt}:${hash}`;
}

/**
 * Constant-time password verification to prevent timing attacks.
 */
export function verifyPassword(password, storedHash) {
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

/**
 * Check if an admin account has already been set up in the database.
 */
export async function hasAdminAccount() {
  try {
    const count = await prisma.adminUser.count();
    return count > 0;
  } catch (err) {
    console.error("Error checking admin user count:", err.message);
    return false;
  }
}

/**
 * Create the initial admin account (only allowed if no admin exists).
 */
export async function createInitialAdmin(username, password) {
  const alreadyExists = await hasAdminAccount();
  if (alreadyExists) {
    throw new Error("Admin setup has already been completed.");
  }

  const cleanUsername = username.trim().toLowerCase();
  const passwordHash = hashPassword(password);

  const admin = await prisma.adminUser.create({
    data: {
      username: cleanUsername,
      passwordHash,
    },
  });

  return { id: admin.id, username: admin.username };
}

/**
 * Safely reset or update an admin user's password.
 */
export async function resetAdminPassword(username, newPassword) {
  if (!username || typeof username !== "string" || username.trim().length < 3) {
    throw new Error("Username must be at least 3 characters long.");
  }
  if (!newPassword || typeof newPassword !== "string" || newPassword.length < 8) {
    throw new Error("Password must be at least 8 characters long.");
  }

  const cleanUsername = username.trim().toLowerCase();
  const passwordHash = hashPassword(newPassword);

  const admin = await prisma.adminUser.upsert({
    where: { username: cleanUsername },
    update: {
      passwordHash,
      updatedAt: new Date(),
    },
    create: {
      username: cleanUsername,
      passwordHash,
    },
  });

  return { success: true, username: admin.username };
}

/**
 * Authenticate against the database first, then fallback to env if no account exists yet.
 */
export async function authenticateUser(username, password) {
  if (!username || !password) return null;
  const cleanUsername = username.trim().toLowerCase();

  try {
    const user = await prisma.adminUser.findUnique({
      where: { username: cleanUsername },
    });

    if (user && user.passwordHash) {
      const isValid = verifyPassword(password, user.passwordHash);
      return isValid ? { username: user.username } : null;
    }
  } catch (err) {
    console.error("Database user authentication lookup failed:", err.message);
  }

  // If admin accounts exist in the database, refuse fallback to default credentials
  const hasAccounts = await hasAdminAccount();
  if (hasAccounts) {
    return null;
  }

  // Fallback to environment variables only if no admin account has ever been set up
  const envUser = (process.env.ADMIN_USER || "operator").toLowerCase();
  const envPass = process.env.ADMIN_PASSWORD || "change-me-now";
  if (cleanUsername === envUser && password === envPass) {
    return { username: envUser };
  }

  return null;
}
