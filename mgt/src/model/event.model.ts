import { invalidateAdminCache } from "@/lib/admin-cache";
import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";
import validator from "validator";

const urlField = {
    type: String,
    trim: true,
    validate: {
        validator: (url: string) => validator.isURL(url, {
            protocols: ["https", "http"],
            require_protocol: true,
        }),
        message: "Enter a valid HTTP or HTTPS URL.",
    },
};

const eventSchema = new Schema({
    title: { type: String, required: true, trim: true, maxLength: 150 },
    description: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    coverImageUrl: urlField,
    isSample: { type: Boolean, immutable: true },
    createdBy: { type: Schema.Types.ObjectId, ref: "Admin", required: true, immutable: true },

    startsAt: { type: Date, required: true },
    endsAt: { type: Date, required: true },
    registrationClosesAt: Date,

    mode: {
        type: String,
        enum: ["offline", "online", "hybrid"],
        default: "offline",
        required: true,
    },
    venue: {
        name: { type: String, trim: true },
        address: { type: String, trim: true },
        mapUrl: urlField,
    },
    meetingUrl: { ...urlField, select: false },

    capacity: {
        type: Number,
        required: true,
        min: 1,
        validate: { validator: Number.isSafeInteger, message: "Capacity must be a whole number." },
    },
    priceInPaise: {
        type: Number,
        required: true,
        default: 0,
        min: 0,
        validate: { validator: Number.isSafeInteger, message: "Price must be in whole paise." },
    },
    status: {
        type: String,
        enum: ["draft", "published", "cancelled", "completed"],
        default: "draft",
        required: true,
    },
}, { timestamps: true, optimisticConcurrency: true });

eventSchema.pre("validate", function () {
    if (this.endsAt <= this.startsAt) {
        this.invalidate("endsAt", "The event must end after it starts.");
    }
    if (this.registrationClosesAt && this.registrationClosesAt > this.startsAt) {
        this.invalidate("registrationClosesAt", "Registration must close by the start of the event.");
    }
    if (this.mode !== "online" && !this.venue?.address) {
        this.invalidate("venue.address", "Enter the venue or meeting point.");
    }
    // Public queries omit the meeting link. Do not require an unselected field on save.
    if (this.mode !== "offline" && !this.meetingUrl && (this.isSelected("meetingUrl") || this.isModified("mode"))) {
        this.invalidate("meetingUrl", "Enter a meeting link for virtual and hybrid events.");
    }
});

eventSchema.index({ status: 1, startsAt: 1 });

export type IEvent = InferSchemaType<typeof eventSchema>;

// Invalidate after successful writes from the dashboard, signup or profile updates.
const invalidateDirectory = async () => invalidateAdminCache("events");
eventSchema.post("save", invalidateDirectory);
eventSchema.post("insertMany", invalidateDirectory);
eventSchema.post(/^(findOneAnd(Update|Replace|Delete)|updateOne|updateMany|replaceOne|deleteOne|deleteMany)$/, invalidateDirectory);

const Event = (models.Event as Model<IEvent> | undefined) ?? model<IEvent>("Event", eventSchema);

export default Event;
