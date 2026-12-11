export function getAllowedDomains() {
  const raw = process.env.ALLOWED_REDIRECT_DOMAINS || "";
  return raw
    .split(",")
    .map((d) => d.trim().toLowerCase())
    .filter(Boolean);
}

export function isHostnameAllowed(hostname, allowedDomains = getAllowedDomains()) {
  const host = String(hostname || "").toLowerCase();
  if (!host) return false;
  return allowedDomains.some(
    (domain) => host === domain || host.endsWith(`.${domain}`)
  );
}

/**
 * Strictly validates a destination URL and prevents open-redirect / XSS protocols.
 */
export function validateDestinationUrl(rawUrl) {
  if (typeof rawUrl !== "string" || !rawUrl.trim()) {
    return { valid: false, error: "Destination URL is required." };
  }

  let parsed;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    return { valid: false, error: "Destination URL must be a valid absolute URL (e.g. https://yourdomain.com/weekly-stock)." };
  }

  const isProd = process.env.NODE_ENV === "production";
  const allowedProtocols = isProd ? ["https:"] : ["https:", "http:"];
  if (!allowedProtocols.includes(parsed.protocol)) {
    return {
      valid: false,
      error: isProd
        ? "Only HTTPS destination URLs are permitted in production."
        : "Only HTTP or HTTPS destination URLs are permitted."
    };
  }

  if (parsed.username || parsed.password) {
    return { valid: false, error: "Destination URL must not contain embedded credentials." };
  }

  const allowedDomains = getAllowedDomains();
  if (allowedDomains.length === 0) {
    return {
      valid: false,
      error: "Server redirect allowlist (ALLOWED_REDIRECT_DOMAINS) is not configured."
    };
  }

  if (!isHostnameAllowed(parsed.hostname, allowedDomains)) {
    return {
      valid: false,
      error: `Domain "${parsed.hostname}" is not in the approved redirect domains (${allowedDomains.join(", ")}).`
    };
  }

  return { valid: true, url: parsed.toString() };
}

/**
 * Builds the permanent backend redirect URL encoded inside the QR image.
 */
export function buildPermanentUrl(slug) {
  const base = (process.env.PUBLIC_BASE_URL || "").trim().replace(/\/+$/, "");
  if (!base) {
    throw new Error("PUBLIC_BASE_URL is not configured.");
  }
  if (
    process.env.NODE_ENV === "production" &&
    /localhost|127\.0\.0\.1/i.test(base)
  ) {
    throw new Error("PUBLIC_BASE_URL must not use localhost in production.");
  }
  return `${base}/qr/${encodeURIComponent(slug)}`;
}
