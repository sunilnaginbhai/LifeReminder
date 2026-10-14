import mongoose from "mongoose";

const blacklistSchema = new mongoose.Schema({
    token: {
        type: String,
        required: [true, "Token is required."],
        unique: true,
    },
    expiresAt: {
        type: Date,
        required: [true, "Token expiry is required."],
    },
}, { timestamps: true });

blacklistSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const BlacklistModel = mongoose.model("Blacklist", blacklistSchema);

export default BlacklistModel;