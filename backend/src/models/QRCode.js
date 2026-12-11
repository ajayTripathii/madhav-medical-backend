import mongoose from "mongoose";

const qrCodeSchema = new mongoose.Schema(
  {
    qrId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true
    },
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120
    },
    destinationUrl: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2048
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true
    },
    scanCount: {
      type: Number,
      default: 0,
      min: 0
    },
    lastScannedAt: {
      type: Date,
      default: null
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
      default: null
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
      default: null
    }
  },
  { timestamps: true }
);

export default mongoose.model("QRCode", qrCodeSchema);
