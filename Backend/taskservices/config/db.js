import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();
let db;
export async function connectDB() {
    if (!db) {
        const dbUrl = process.env.DBURL || process.env.MONGO_URI || process.env.MONGODB_URI;
        if (!dbUrl) {
            throw new Error("MongoDB connection string missing. Set DBURL in taskservices/.env");
        }
        db = await mongoose.connect(dbUrl, {});
    }

    return db;
};
