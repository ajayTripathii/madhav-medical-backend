import crypto from "node:crypto";
import QRCodeLib from "qrcode";

const QR_OPTIONS = {
  errorCorrectionLevel: "H",
  margin: 2,
  width: 1024,
  color: {
    dark: "#04261e",
    light: "#ffffff"
  }
};

export function generateQrId() {
  return `QR-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;
}

export function generateSlug(customSlug) {
  if (customSlug && typeof customSlug === "string") {
    const cleaned = customSlug
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 48);
    if (cleaned.length >= 3) return cleaned;
  }
  return `med-${crypto.randomBytes(4).toString("hex")}`;
}

export async function generateQrDataUrl(permanentUrl) {
  return QRCodeLib.toDataURL(permanentUrl, {
    ...QR_OPTIONS,
    width: 512
  });
}

export async function generateQrPngBuffer(permanentUrl) {
  return QRCodeLib.toBuffer(permanentUrl, {
    ...QR_OPTIONS,
    type: "png"
  });
}

export async function generateQrSvgString(permanentUrl) {
  return QRCodeLib.toString(permanentUrl, {
    ...QR_OPTIONS,
    type: "svg"
  });
}

/**
 * Extracts coarse, privacy-safe device and browser categories without storing raw UA or IP.
 */
export function parsePrivacySafeAgent(userAgent = "") {
  const ua = String(userAgent);
  let deviceCategory = "Desktop";
  if (/bot|crawl|spider|slurp|curl|wget/i.test(ua)) {
    deviceCategory = "Bot";
  } else if (/ipad|tablet|playbook|silk|(android(?!.*mobile))/i.test(ua)) {
    deviceCategory = "Tablet";
  } else if (/mobile|iphone|ipod|android|blackberry|iemobile|opera mini/i.test(ua)) {
    deviceCategory = "Mobile";
  } else if (!ua) {
    deviceCategory = "Other";
  }

  let browserCategory = "Other";
  if (/edg\//i.test(ua)) browserCategory = "Edge";
  else if (/firefox|fxios/i.test(ua)) browserCategory = "Firefox";
  else if (/chrome|crios/i.test(ua)) browserCategory = "Chrome";
  else if (/safari/i.test(ua)) browserCategory = "Safari";

  return { deviceCategory, browserCategory };
}
