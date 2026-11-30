export const SESSION_COOKIE_NAME = "operator_session";

function getAuthSecret() {
  return (
    process.env.SESSION_SECRET ||
    process.env.ADMIN_PASSWORD ||
    "floodline-rescue-auth-secret-key-prod-2026"
  );
}

/**
 * Generate a cryptographically signed HMAC token for the session cookie using Web Crypto.
 * Compatible with Edge and Node.js runtimes.
 */
export async function signSessionToken(username, maxAgeSeconds = 86400) {
  const secret = getAuthSecret();
  const expiresAt = Date.now() + maxAgeSeconds * 1000;
  const data = `${username}:${expiresAt}`;
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(data));
  const sigHex = Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  return `${data}:${sigHex}`;
}

/**
 * Verify session token validity and expiration using Web Crypto.
 * Compatible with Edge and Node.js runtimes.
 */
export async function verifySessionToken(token) {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(":");
  if (parts.length !== 3) return null;

  const [username, expiresAtStr, sigHex] = parts;
  const expiresAt = Number(expiresAtStr);
  if (!Number.isFinite(expiresAt) || Date.now() > expiresAt) return null;

  const data = `${username}:${expiresAtStr}`;
  const secret = getAuthSecret();

  try {
    const key = await crypto.subtle.importKey(
      "raw",
      new TextEncoder().encode(secret),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["verify"]
    );
    const matches = sigHex.match(/.{1,2}/g);
    if (!matches) return null;
    const sigBytes = new Uint8Array(matches.map((b) => parseInt(b, 16)));
    const valid = await crypto.subtle.verify(
      "HMAC",
      key,
      sigBytes,
      new TextEncoder().encode(data)
    );
    return valid ? { username, expiresAt } : null;
  } catch {
    return null;
  }
}
