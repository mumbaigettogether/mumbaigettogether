import { instagramProfile, interests, occupations } from "@/constant/interests.constant";
import { invalidateAdminCache } from "@/lib/admin-cache";
import mongoose, { Schema, models, model } from 'mongoose';
import validator from "validator";

export interface IUser {
    marketingEmails?: boolean,
    policiesAcceptedAt?: Date,
    policyVersion?: string,
    createdAt?: Date,
    updatedAt?: Date,
    firstName: string,
    lastName?: string,
    email: string,
    phone?: string,
    picture?: string,
    googleId?: string,
    method: string,
    password?: string,
    isEmailVerified?: boolean,
    dob?: Date,
    gender?: string,
    city?: string,
    area?: string,
    occupation?: string,
    instagramUrl?: string,
    interests?: string[],
    bio?: string,
    role?: string
}

const userSchema = new Schema<IUser>(
    {
        marketingEmails: { type: Boolean, default: false },
        policiesAcceptedAt: Date,
        policyVersion: String,
        role: {
            type: String,
            default: "USER"
        },

        firstName: {
            type: String,
            required: [true, "First name is mandatory"],
            trim: true,
            maxLength: [20, "First name should not exceed 20 characters."]
        },

        lastName: {
            type: String,
            required: false,
            trim: true,
            maxLength: [20, "Last name should not exceed 20 characters"]
        },

        email: {
            type: String,
            required: [true, "Email is mandatory."],
            unique: true,
            lowercase: true,
            validate: {
                validator: (value: string) => validator.isEmail(value),
                message: "Enter a valid email id."
            }
        },

        isEmailVerified: {
            type: Boolean,
            required: false,
            default: false
        },

        dob: Date,
        picture: String,
        googleId: { type: String, unique: true, sparse: true },
        phone: {
            type: String,
            required: false,
            trim: true,
            match: [/^[0-9]\d{9}$/, "Enter a valid 10-digit phone number."]
        },

        method: {
            type: String,
            enum: {
                values: ["Google", "WebApp"],
                message: "Pass a valid method for signup."
            }
        },

        password: {
            type: String,
            required: false,
            trim: true,
        },

        gender: {
            type: String,
            required: false,
            enum: {
                values: ["Male", "Female", "Other"],
                message: "Kindly select one of the specified values."
            }
        },

        city: { type: String, trim: true, maxLength: 60 },
        area: { type: String, trim: true, maxLength: 60 },
        occupation: { type: String, enum: ["", ...occupations] },
        instagramUrl: { type: String, trim: true, match: instagramProfile },
        interests: { type: [{ type: String, enum: interests }], default: undefined },

        bio: {
            type: String,
            required: false,
            default: "Let's connect via MGT.",
            minLength: [3, "Minimum 3 characters are required."],
            maxLength: [256, "Bio should not exceed 256 characters limit."]
        }

    },
    {
        timestamps: true
    }
)

// Invalidate after successful writes from the dashboard, signup or profile updates.
const invalidateDirectory = async () => invalidateAdminCache("users");
userSchema.post("save", invalidateDirectory);
userSchema.post("insertMany", invalidateDirectory);
userSchema.post(/^(findOneAnd(Update|Replace|Delete)|updateOne|updateMany|replaceOne|deleteOne|deleteMany)$/, invalidateDirectory);

const User = (models.User as mongoose.Model<IUser> | undefined) ?? model<IUser>("User", userSchema);

export default User;

// Next.js reloads modules during development. Reusing an existing mongoose model prevents the following error.
// OverwriteModelError: Cannot overwrite 'User' model once compiled
