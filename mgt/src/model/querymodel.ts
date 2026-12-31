import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";
import validator from "validator";

const querySchema = new Schema({
  name: { type: String, required: true, trim: true, maxLength: 100 },
  email: {
    type: String, required: true, lowercase: true, trim: true, maxLength: 254,
    validate: { validator: (email: string) => validator.isEmail(email), message: "Enter a valid email address." },
  },
  contact: { type: String, required: true, trim: true, match: /^(?:\+?91)?\d{10}$/ },
  message: { type: String, required: true, trim: true, maxLength: 3000 },
  member: { type: Schema.Types.ObjectId, ref: "User" },
}, { timestamps: true });

querySchema.index({ createdAt: -1, _id: -1 });

export type IQuery = InferSchemaType<typeof querySchema>;
const Query = (models.Query as Model<IQuery> | undefined) ?? model<IQuery>("Query", querySchema);
export default Query;
