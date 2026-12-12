export function getAllowedDomains() {
  const raw = process.env.ALLOWED_REDIRECT_DOMAINS || "";

  return raw
    .split(",")
    .map((domain) => domain.trim().toLowerCase())
    .filter(Boolean);
}

export function isHostnameAllowed(
  hostname,
  allowedDomains = getAllowedDomains(),
) {
  const host = String(hostname || "").toLowerCase();

  if (!host) return false;

  return allowedDomains.some(
    (domain) => host === domain || host.endsWith(`.${domain}`),
  );
}

function isPrivateIPv4(hostname) {
  const parts = hostname.split(".").map(Number);

  if (
    parts.length !== 4 ||
    parts.some((part) => !Number.isInteger(part) || part < 0 || part > 255)
  ) {
    return false;
  }

  const [a, b] = parts;

  return (
    a === 10 ||
    a === 127 ||
    a === 0 ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) ||
    (a === 169 && b === 254)
  );
}

export function validateDestinationUrl(rawUrl) {
  if (typeof rawUrl !== "string" || !rawUrl.trim()) {
    return { valid: false, error: "Destination URL is required." };
  }

  let parsed;

  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    return { valid: false, error: "Invalid absolute destination URL." };
  }

  const isProd = process.env.NODE_ENV === "production";

  if (
    parsed.protocol !== "https:" &&
    !(parsed.protocol === "http:" && !isProd)
  ) {
    return {
      valid: false,
      error: "Only HTTPS is allowed in production.",
    };
  }

  if (parsed.username || parsed.password) {
    return { valid: false, error: "Embedded credentials are not allowed." };
  }

  const hostname = parsed.hostname.toLowerCase();

  if (!isProd) {
    const isLocalhost =
      hostname === "localhost" ||
      hostname === "127.0.0.1" ||
      hostname === "::1";

    const isPrivateIP = isPrivateIPv4(hostname);

    if (isLocalhost || isPrivateIP) {
      return { valid: true, url: parsed.toString() };
    }
  }

  const allowedDomains = getAllowedDomains();

  if (!isHostnameAllowed(hostname, allowedDomains)) {
    return {
      valid: false,
      error: `Domain "${hostname}" is not approved.`,
    };
  }

  return { valid: true, url: parsed.toString() };
}

export function buildPermanentUrl(slug) {
  const base = (process.env.PUBLIC_BASE_URL || "").trim().replace(/\/+$/, "");

  if (!base) {
    throw new Error("PUBLIC_BASE_URL is not configured.");
  }

  const parsed = new URL(base);

  if (process.env.NODE_ENV === "production" && parsed.protocol !== "https:") {
    throw new Error("Production PUBLIC_BASE_URL must use HTTPS.");
  }

  if (
    process.env.NODE_ENV === "production" &&
    /localhost|127\.0\.0\.1/i.test(parsed.hostname)
  ) {
    throw new Error("PUBLIC_BASE_URL must not use localhost in production.");
  }

  return `${base}/qr/${encodeURIComponent(slug)}`;
}
