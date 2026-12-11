import QRCode from "../models/QRCode.js";
import ScanLog from "../models/ScanLog.js";
import { validateDestinationUrl, buildPermanentUrl, getAllowedDomains } from "../utils/urlValidator.js";
import {
  generateQrId,
  generateSlug,
  generateQrDataUrl,
  generateQrPngBuffer,
  generateQrSvgString
} from "../services/qrService.js";

async function formatQrRecord(doc) {
  const permanentUrl = buildPermanentUrl(doc.slug);
  const previewDataUrl = await generateQrDataUrl(permanentUrl);
  return {
    id: doc._id,
    qrId: doc.qrId,
    slug: doc.slug,
    name: doc.name,
    destinationUrl: doc.destinationUrl,
    permanentUrl,
    previewDataUrl,
    isActive: doc.isActive,
    scanCount: doc.scanCount,
    lastScannedAt: doc.lastScannedAt,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt
  };
}

export async function createQR(req, res, next) {
  try {
    const { name, destinationUrl, slug: customSlug, isActive = true } = req.body || {};

    if (typeof name !== "string" || name.trim().length < 2 || name.trim().length > 120) {
      return res.status(400).json({ success: false, message: "QR name must be between 2 and 120 characters." });
    }

    const urlCheck = validateDestinationUrl(destinationUrl);
    if (!urlCheck.valid) {
      return res.status(400).json({ success: false, message: urlCheck.error });
    }

    let slug = generateSlug(customSlug);
    if (await QRCode.exists({ slug })) {
      if (customSlug) {
        return res.status(409).json({ success: false, message: `Slug "${slug}" is already in use.` });
      }
      slug = generateSlug();
    }

    let qrId = generateQrId();
    while (await QRCode.exists({ qrId })) {
      qrId = generateQrId();
    }

    const created = await QRCode.create({
      qrId,
      slug,
      name: name.trim(),
      destinationUrl: urlCheck.url,
      isActive: Boolean(isActive),
      createdBy: req.admin._id,
      updatedBy: req.admin._id
    });

    const data = await formatQrRecord(created);
    return res.status(201).json({ success: true, data });
  } catch (err) {
    return next(err);
  }
}

export async function listQRs(req, res, next) {
  try {
    const { search = "", status = "all" } = req.query;
    const filter = {};

    if (status === "active") filter.isActive = true;
    else if (status === "inactive") filter.isActive = false;

    if (typeof search === "string" && search.trim()) {
      const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const regex = new RegExp(escaped, "i");
      filter.$or = [{ name: regex }, { qrId: regex }, { slug: regex }, { destinationUrl: regex }];
    }

    const docs = await QRCode.find(filter).sort({ createdAt: -1 }).lean();
    const items = await Promise.all(docs.map((doc) => formatQrRecord(doc)));

    return res.status(200).json({
      success: true,
      allowedDomains: getAllowedDomains(),
      data: items
    });
  } catch (err) {
    return next(err);
  }
}

export async function getQR(req, res, next) {
  try {
    const doc = await QRCode.findById(req.params.id).lean();
    if (!doc) {
      return res.status(404).json({ success: false, message: "QR code not found." });
    }
    const data = await formatQrRecord(doc);
    return res.status(200).json({ success: true, data });
  } catch (err) {
    return next(err);
  }
}

export async function updateQR(req, res, next) {
  try {
    const { name, destinationUrl, isActive } = req.body || {};
    const doc = await QRCode.findById(req.params.id);
    if (!doc) {
      return res.status(404).json({ success: false, message: "QR code not found." });
    }

    if (name !== undefined) {
      if (typeof name !== "string" || name.trim().length < 2 || name.trim().length > 120) {
        return res.status(400).json({ success: false, message: "QR name must be between 2 and 120 characters." });
      }
      doc.name = name.trim();
    }

    if (destinationUrl !== undefined) {
      const urlCheck = validateDestinationUrl(destinationUrl);
      if (!urlCheck.valid) {
        return res.status(400).json({ success: false, message: urlCheck.error });
      }
      doc.destinationUrl = urlCheck.url;
    }

    if (isActive !== undefined) {
      doc.isActive = Boolean(isActive);
    }

    // Preserve qrId and slug so printed QR codes never change.
    doc.updatedBy = req.admin._id;
    await doc.save();

    const data = await formatQrRecord(doc);
    return res.status(200).json({ success: true, data });
  } catch (err) {
    return next(err);
  }
}

export async function toggleQRStatus(req, res, next) {
  try {
    const doc = await QRCode.findById(req.params.id);
    if (!doc) {
      return res.status(404).json({ success: false, message: "QR code not found." });
    }

    const nextState =
      typeof req.body?.isActive === "boolean" ? req.body.isActive : !doc.isActive;
    doc.isActive = nextState;
    doc.updatedBy = req.admin._id;
    await doc.save();

    const data = await formatQrRecord(doc);
    return res.status(200).json({ success: true, data });
  } catch (err) {
    return next(err);
  }
}

export async function deleteQR(req, res, next) {
  try {
    const doc = await QRCode.findByIdAndDelete(req.params.id);
    if (!doc) {
      return res.status(404).json({ success: false, message: "QR code not found." });
    }
    await ScanLog.deleteMany({ qrCode: doc._id });
    return res.status(200).json({ success: true, message: "QR code deleted successfully." });
  } catch (err) {
    return next(err);
  }
}

export async function downloadQR(req, res, next) {
  try {
    const format = String(req.query.format || "png").toLowerCase();
    if (!["png", "svg"].includes(format)) {
      return res.status(400).json({ success: false, message: "Supported download formats are png and svg." });
    }

    const doc = await QRCode.findById(req.params.id).lean();
    if (!doc) {
      return res.status(404).json({ success: false, message: "QR code not found." });
    }

    const permanentUrl = buildPermanentUrl(doc.slug);
    const filename = `${doc.slug}-qr.${format}`;

    if (format === "svg") {
      const svg = await generateQrSvgString(permanentUrl);
      res.setHeader("Content-Type", "image/svg+xml; charset=utf-8");
      res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
      return res.status(200).send(svg);
    }

    const png = await generateQrPngBuffer(permanentUrl);
    res.setHeader("Content-Type", "image/png");
    res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
    return res.status(200).send(png);
  } catch (err) {
    return next(err);
  }
}
