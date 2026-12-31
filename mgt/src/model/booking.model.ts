import { sendPromotion } from "@/service/marketing.service";
import Event from "@/model/event.model";
import User from "@/model/user.model";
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
  promotionClaimedAt: { type: Date, select: false },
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

// Trigger only on confirmation. A check-in, edit or a repeated payment callback must not send twice.
async function bookingPromotion(id: unknown) {
  try {
    const booking = await Booking.findOne({ _id: id, status: "confirmed", promotionClaimedAt: null })
      .select("user event").lean();
    if (!booking) return;
    const [user, event] = await Promise.all([
      User.findOne({ _id: booking.user, isEmailVerified: true, marketingEmails: true })
        .select("firstName lastName email isEmailVerified marketingEmails").lean(),
      Event.findById(booking.event).select("title").lean(),
    ]);
    if (!user || !event) return;
    const claimed = await Booking.updateOne({ _id: id, status: "confirmed", promotionClaimedAt: null },
      { $set: { promotionClaimedAt: new Date() } }, { timestamps: false });
    if (claimed.modifiedCount === 1) await sendPromotion(user, event.title);
  } catch {
    // A mail provider error must never reverse or fail a successful booking.
    console.error("Booking promotion could not be sent");
  }
}

bookingSchema.pre("save", function () {
  this.$locals.notify = this.status === "confirmed" && (this.isNew || this.isModified("status"));
});
bookingSchema.post("save", async function (doc) {
  if (doc.$locals.notify) await bookingPromotion(doc._id);
});
bookingSchema.post("insertMany", async function (docs: unknown) {
  if (!Array.isArray(docs)) return;
  for (const doc of docs) if (doc.status === "confirmed") await bookingPromotion(doc._id);
});

function setsConfirmed(update: unknown) {
  const change = update as { status?: string; $set?: { status?: string } } | null;
  return (change?.$set?.status ?? change?.status) === "confirmed";
}
bookingSchema.post("findOneAndUpdate", async function (doc) {
  if (doc?._id && setsConfirmed(this.getUpdate())) await bookingPromotion(doc._id);
});
bookingSchema.post("updateOne", async function (result) {
  const id = result.upsertedId ?? this.getFilter()._id;
  if (id && (result.modifiedCount || result.upsertedCount) && setsConfirmed(this.getUpdate())) {
    await bookingPromotion(id);
  }
});

// One participant per confirmed reservation. Failed payment retries retain their own records.
bookingSchema.index({ event: 1, user: 1 }, { unique: true, partialFilterExpression: { status: "confirmed" } });
bookingSchema.index({ user: 1, createdAt: -1 });
bookingSchema.index({ event: 1, status: 1 });

export type IBooking = InferSchemaType<typeof bookingSchema>;
const Booking = (models.Booking as Model<IBooking> | undefined) ?? model<IBooking>("Booking", bookingSchema);
export default Booking;
