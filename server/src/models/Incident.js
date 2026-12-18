import mongoose from "mongoose";

const timelineEntrySchema = new mongoose.Schema(
  {
    action: {
      type: String,
      enum: ["CREATED", "STATUS_CHANGED", "COMMENT_ADDED"],
      required: true,
    },
    fromStatus: {
      type: String,
      default: null,
    },
    toStatus: {
      type: String,
      default: null,
    },
    message: {
      type: String,
      required: true,
    },
    actor: {
      type: String,
      default: "system",
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false },
);

const incidentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 5,
      maxlength: 120,
    },
    description: {
      type: String,
      required: true,
      maxlength: 2000,
    },
    service: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    severity: {
      type: String,
      enum: ["P1", "P2", "P3", "P4"],
      required: true,
    },
    status: {
      type: String,
      enum: ["OPEN", "ACKNOWLEDGED", "INVESTIGATING", "RESOLVED"],
      default: "OPEN",
    },
    assignee: {
      type: String,
      trim: true,
      default: "Unassigned",
    },
    slaDueAt: {
      type: Date,
      required: true,
    },
    resolvedAt: {
      type: Date,
      default: null,
    },
    timeline: {
      type: [timelineEntrySchema],
      default: [],
    },
  },
  { timestamps: true },
);

incidentSchema.index({ status: 1, severity: 1, createdAt: -1 });
incidentSchema.index({ service: 1, status: 1 });

const Incident =
  mongoose.models.Incident || mongoose.model("Incident", incidentSchema);

export default Incident;
