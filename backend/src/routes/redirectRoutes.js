import { Router } from "express";
import QRCode from "../models/QRCode.js";
import ScanLog from "../models/ScanLog.js";
import { validateDestinationUrl } from "../utils/urlValidator.js";
import { parsePrivacySafeAgent } from "../services/qrService.js";

const router = Router();

function renderBrandedErrorPage(title, message) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title} | Madhav Medical Store</title>
  <style>
    body { margin: 0; font-family: system-ui, -apple-system, sans-serif; background: #f2fbf7; color: #0f2a22; display: grid; place-items: center; min-height: 100vh; padding: 20px; }
    .card { max-width: 440px; width: 100%; background: #fff; border: 1px solid #d6eadf; border-radius: 20px; padding: 32px; text-align: center; box-shadow: 0 18px 44px rgba(6, 78, 59, 0.12); }
    .badge { display: inline-block; padding: 6px 14px; border-radius: 999px; background: #fef2f2; color: #dc2626; font-weight: 700; font-size: 12px; margin-bottom: 14px; }
    h1 { margin: 0 0 10px; font-size: 22px; color: #064e3b; }
    p { margin: 0; color: #53695f; line-height: 1.55; font-size: 15px; }
  </style>
</head>
<body>
  <div class="card">
    <div class="badge">Madhav Medical Store</div>
    <h1>${title}</h1>
    <p>${message}</p>
  </div>
</body>
</html>`;
}

router.get("/:slug", async (req, res) => {
  res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, private");
  res.setHeader("Pragma", "no-cache");

  try {
    const slug = String(req.params.slug || "").trim().toLowerCase();
    if (!slug || !/^[a-z0-9-]+$/.test(slug)) {
      return res.status(404).send(renderBrandedErrorPage("Invalid QR Code", "This QR code link is invalid or malformed."));
    }

    const qr = await QRCode.findOne({ slug }).lean();
    if (!qr) {
      return res.status(404).send(renderBrandedErrorPage("QR Code Not Found", "This QR code is no longer available or has been removed."));
    }

    if (!qr.isActive) {
      return res.status(410).send(renderBrandedErrorPage("QR Code Inactive", "This QR code is currently deactivated by Madhav Medical Store."));
    }

    const urlCheck = validateDestinationUrl(qr.destinationUrl);
    if (!urlCheck.valid) {
      return res.status(403).send(renderBrandedErrorPage("Blocked Destination", "This QR destination did not pass security validation."));
    }

    // Record privacy-safe scan analytics; never let analytics failure block the redirect.
    try {
      const { deviceCategory, browserCategory } = parsePrivacySafeAgent(req.headers["user-agent"]);
      const now = new Date();
      await Promise.all([
        ScanLog.create({
          qrCode: qr._id,
          slug: qr.slug,
          deviceCategory,
          browserCategory,
          scannedAt: now
        }),
        QRCode.updateOne(
          { _id: qr._id },
          { $inc: { scanCount: 1 }, $set: { lastScannedAt: now } }
        )
      ]);
    } catch {
      // Analytics errors are intentionally swallowed so customer redirects always succeed.
    }

    return res.redirect(302, urlCheck.url);
  } catch {
    return res.status(500).send(renderBrandedErrorPage("Service Unavailable", "Unable to process this QR redirect right now. Please try again shortly."));
  }
});

export default router;
