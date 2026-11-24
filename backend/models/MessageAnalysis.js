const mongoose = require("mongoose");

const messageAnalysisSchema = new mongoose.Schema(
    {
        senderNumber: {
            type: String,
            required: true,
            trim: true
        },

        messageText: {
            type: String,
            required: true,
            trim: true
        },

        riskLevel: {
            type: String,
            enum: ["LOW", "MEDIUM", "HIGH", "UNKNOWN"],
            default: "UNKNOWN"
        },

        riskScore: {
            type: Number,
            default: 0
        },

        threatType: {
            type: String,
            default: "UNKNOWN"
        },

        suspiciousUrls: {
            type: [String],
            default: []
        },

        analysisReason: {
            type: [String],
            default: []
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model(
    "MessageAnalysis",
    messageAnalysisSchema
);