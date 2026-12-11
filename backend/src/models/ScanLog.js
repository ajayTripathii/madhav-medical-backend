import mongoose from "mongoose";

const scanLogSchema = new mongoose.Schema(
  {
    qrCode: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "QRCode",
      required: true,
      index: true
    },
    slug: {
      type: String,
      required: true,
      index: true
    },
    deviceCategory: {
      type: String,
      enum: ["Mobile", "Tablet", "Desktop", "Bot", "Other"],
      default: "Other"
    },
    browserCategory: {
      type: String,
      enum: ["Chrome", "Safari", "Firefox", "Edge", "Other"],
      default: "Other"
    },
    scannedAt: {
      type: Date,
      default: Date.now,
      index: true
    }
  },
  { versionKey: false }
);

scanLogSchema.index({ qrCode: 1, scannedAt: -1 });

export default mongoose.model("ScanLog", scanLogSchema);
