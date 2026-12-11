import mongoose from "mongoose";
import QRCode from "../models/QRCode.js";
import ScanLog from "../models/ScanLog.js";

export async function getOverview(req, res, next) {
  try {
    const [totalQRs, activeQRs, inactiveQRs, totalScansAgg, dailyStats, monthlyStats, deviceStats, browserStats] =
      await Promise.all([
        QRCode.countDocuments(),
        QRCode.countDocuments({ isActive: true }),
        QRCode.countDocuments({ isActive: false }),
        QRCode.aggregate([{ $group: { _id: null, total: { $sum: "$scanCount" } } }]),
        ScanLog.aggregate([
          {
            $match: {
              scannedAt: { $gte: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000) }
            }
          },
          {
            $group: {
              _id: { $dateToString: { format: "%Y-%m-%d", date: "$scannedAt" } },
              count: { $sum: 1 }
            }
          },
          { $sort: { _id: 1 } }
        ]),
        ScanLog.aggregate([
          {
            $match: {
              scannedAt: { $gte: new Date(Date.now() - 365 * 24 * 60 * 60 * 1000) }
            }
          },
          {
            $group: {
              _id: { $dateToString: { format: "%Y-%m", date: "$scannedAt" } },
              count: { $sum: 1 }
            }
          },
          { $sort: { _id: 1 } }
        ]),
        ScanLog.aggregate([
          { $group: { _id: "$deviceCategory", count: { $sum: 1 } } },
          { $sort: { count: -1 } }
        ]),
        ScanLog.aggregate([
          { $group: { _id: "$browserCategory", count: { $sum: 1 } } },
          { $sort: { count: -1 } }
        ])
      ]);

    const totalScans = totalScansAgg[0]?.total || 0;

    return res.status(200).json({
      success: true,
      data: {
        summary: {
          totalQRs,
          activeQRs,
          inactiveQRs,
          totalScans
        },
        dailyStats: dailyStats.map((d) => ({ date: d._id, count: d.count })),
        monthlyStats: monthlyStats.map((m) => ({ month: m._id, count: m.count })),
        deviceStats: deviceStats.map((d) => ({ category: d._id, count: d.count })),
        browserStats: browserStats.map((b) => ({ category: b._id, count: b.count }))
      }
    });
  } catch (err) {
    return next(err);
  }
}

export async function getQRAnalytics(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid QR ID." });
    }

    const qr = await QRCode.findById(id).lean();
    if (!qr) {
      return res.status(404).json({ success: false, message: "QR code not found." });
    }

    const qrObjectId = new mongoose.Types.ObjectId(id);
    const [dailyStats, monthlyStats, deviceStats, browserStats, recentScans] = await Promise.all([
      ScanLog.aggregate([
        { $match: { qrCode: qrObjectId } },
        {
          $group: {
            _id: { $dateToString: { format: "%Y-%m-%d", date: "$scannedAt" } },
            count: { $sum: 1 }
          }
        },
        { $sort: { _id: 1 } },
        { $limit: 30 }
      ]),
      ScanLog.aggregate([
        { $match: { qrCode: qrObjectId } },
        {
          $group: {
            _id: { $dateToString: { format: "%Y-%m", date: "$scannedAt" } },
            count: { $sum: 1 }
          }
        },
        { $sort: { _id: 1 } },
        { $limit: 12 }
      ]),
      ScanLog.aggregate([
        { $match: { qrCode: qrObjectId } },
        { $group: { _id: "$deviceCategory", count: { $sum: 1 } } },
        { $sort: { count: -1 } }
      ]),
      ScanLog.aggregate([
        { $match: { qrCode: qrObjectId } },
        { $group: { _id: "$browserCategory", count: { $sum: 1 } } },
        { $sort: { count: -1 } }
      ]),
      ScanLog.find({ qrCode: qrObjectId })
        .sort({ scannedAt: -1 })
        .limit(20)
        .select("deviceCategory browserCategory scannedAt")
        .lean()
    ]);

    return res.status(200).json({
      success: true,
      data: {
        qr: {
          id: qr._id,
          qrId: qr.qrId,
          slug: qr.slug,
          name: qr.name,
          destinationUrl: qr.destinationUrl,
          isActive: qr.isActive,
          scanCount: qr.scanCount,
          lastScannedAt: qr.lastScannedAt
        },
        dailyStats: dailyStats.map((d) => ({ date: d._id, count: d.count })),
        monthlyStats: monthlyStats.map((m) => ({ month: m._id, count: m.count })),
        deviceStats: deviceStats.map((d) => ({ category: d._id, count: d.count })),
        browserStats: browserStats.map((b) => ({ category: b._id, count: b.count })),
        recentScans
      }
    });
  } catch (err) {
    return next(err);
  }
}

export async function getRecentScans(req, res, next) {
  try {
    const limit = Math.min(Math.max(Number(req.query.limit) || 25, 1), 100);
    const scans = await ScanLog.find()
      .sort({ scannedAt: -1 })
      .limit(limit)
      .populate("qrCode", "name qrId slug")
      .lean();

    return res.status(200).json({
      success: true,
      data: scans
    });
  } catch (err) {
    return next(err);
  }
}
