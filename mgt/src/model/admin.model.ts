import mongoose, { Schema, models, model } from 'mongoose';
import { hashPassword } from "@/lib/password";
import validator from "validator";

export interface IAdmin {
    createdAt?: Date,
    firstName: string,
    lastName?: string,
    email: string,
    phone?: string,
    method: string,
    password?: string,
    isEmailVerified?: boolean,
    dob?: Date,
    gender?: string,
    bio?: string,
    role: string
}

const adminSchema = new Schema<IAdmin>(
    {
        role: {
            type: String,
            default: "ADMIN"
        },

        firstName: {
            type: String,
            required: [true, "First name is mandatory"],
            trim: true,
            minLength: [2, "First name should contain minimum 2 characters."],
            maxLength: [20, "First name should not exceed 20 characters."]
        },

        lastName: {
            type: String,
            required: false,
            trim: true,
            minLength: [2, "Last name should have atleast 2 characters."],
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

        phone: {
            type: String,
            required: [true, "Phone number is mandatory"],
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
            select: false,
        },

        gender: {
            type: String,
            required: false,
            enum: {
                values: ["Male", "Female", "Other"],
                message: "Kindly select one of the specified values."
            }
        },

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

adminSchema.pre("save", async function () {
    if (this.isModified("password") && this.password) {
        this.password = await hashPassword(this.password);
    }
});

const Admin = (models.Admin as mongoose.Model<IAdmin> | undefined) ?? model<IAdmin>("Admin", adminSchema);

export default Admin;

// Next.js reloads modules during development. Reusing an existing mongoose model prevents the following error.
// OverwriteModelError: Cannot overwrite 'Admin' model once compiled
