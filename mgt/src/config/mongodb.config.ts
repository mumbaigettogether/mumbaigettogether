import mongoose, { type ConnectOptions } from "mongoose";


declare global {
    var mongoConnectionPromise:
        Promise<typeof mongoose> | null | undefined;
}

const options: ConnectOptions = {
    maxPoolSize: 10,
    minPoolSize: 0,
    maxIdleTimeMS: 30000,
    serverSelectionTimeoutMS: 5000,
    waitQueueTimeoutMS: 5000,
    bufferCommands: false,
};

export const connectDB = async () => {
    const uri = process.env.MONGODB_URI;

    if (!uri) {
        throw new Error("MONGODB_URI is missing");
    }

    if (mongoose.connection.readyState === 1) {
        return mongoose;
    }

    if (!globalThis.mongoConnectionPromise) {
        globalThis.mongoConnectionPromise =
            mongoose.connect(uri, options);
    }

    try {
        return await globalThis.mongoConnectionPromise;
    } finally {
        globalThis.mongoConnectionPromise = null;
    }
};