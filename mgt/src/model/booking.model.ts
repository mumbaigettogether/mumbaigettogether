import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

const bookingSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: "User", required: true, immutable: true },
  event: { type: Schema.Types.ObjectId, ref: "Event", required: true, immutable: true },
  status: {
    type: String, enum: ["pending", "confirmed", "cancelled", "failed", "refunded"],
    required: true, default: "pending",
  },
  amountInPaise: { type: Number, min: 0, validate: Number.isSafeInteger, required: true, immutable: true },
  currency: { type: String, enum: ["INR"], default: "INR", immutable: true, required: true },
  paymentStatus: {
    type: String, enum: ["pending", "authorized", "captured", "failed", "refunded", "free"],
    default: "pending", required: true,
  },
  razorpayOrderId: { type: String, unique: true, sparse: true, trim: true },
  razorpayPaymentId: { type: String, unique: true, sparse: true, trim: true },
  razorpayRefundId: { type: String, unique: true, sparse: true, trim: true },
  paidAt: Date,
  checkedInAt: Date,
}, { timestamps: true, optimisticConcurrency: true });

bookingSchema.pre("validate", function () {
  if (this.amountInPaise === 0) this.paymentStatus = "free";
  if (this.amountInPaise > 0 && this.paymentStatus === "free") this.invalidate("paymentStatus", "Payment required.");
  if (this.status === "confirmed" && this.amountInPaise > 0 && this.paymentStatus !== "captured") {
    this.invalidate("status", "Paid bookings require captured payment.");
  }
  if (["captured", "authorized", "refunded"].includes(this.paymentStatus) &&
      (!this.razorpayOrderId || !this.razorpayPaymentId)) {
    this.invalidate("razorpayPaymentId", "Razorpay order and payment IDs are required.");
  }
  if ((this.status === "refunded") !== (this.paymentStatus === "refunded") ||
      (this.status === "refunded" && !this.razorpayRefundId)) {
    this.invalidate("status", "Refund details are incomplete.");
  }
  if (this.checkedInAt && this.status !== "confirmed") this.invalidate("checkedInAt", "Confirm the booking first.");
});

// One participant per confirmed reservation. Failed payment retries retain their own records.
bookingSchema.index({ event: 1, user: 1 }, { unique: true, partialFilterExpression: { status: "confirmed" } });
bookingSchema.index({ user: 1, createdAt: -1 });
bookingSchema.index({ event: 1, status: 1 });

export type IBooking = InferSchemaType<typeof bookingSchema>;
const Booking = (models.Booking as Model<IBooking> | undefined) ?? model<IBooking>("Booking", bookingSchema);
export default Booking;
