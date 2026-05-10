import mongoose from "mongoose";

const connectDB = async () => {
    try {
        if (!process.env.MONGODB_URI || process.env.MONGODB_URI.includes('localhost')) {
            console.warn('⚠️  MONGODB_URI is set to localhost — MongoDB not found locally.');
            console.warn('   Please update MONGODB_URI in backend/.env with a MongoDB Atlas connection string.');
            console.warn('   Get a free cluster at: https://www.mongodb.com/atlas');
            return;
        }
        const conn = await mongoose.connect(process.env.MONGODB_URI);
        console.log(`✅ MONGODB CONNECTED: ${conn.connection.host}`);
    } catch (error) {
        console.error(`❌ Error connecting to MongoDB: ${error.message}`);
        process.exit(1);
    }
};

export default connectDB;