const mongoose = require("mongoose");

const callAnalysisSchema = new mongoose.Schema(
    {
        callerNumber: {
            type: String,
            required: true,
            trim: true
        },

        callType: {
            type: String,
            enum: ["INCOMING", "OUTGOING", "MISSED"],
            default: "INCOMING"
        },

        duration: {
            type: Number,
            default: 0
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

        callFrequency: {
            type: Number,
            default: 1
        },

        suspiciousPattern: {
            type: Boolean,
            default: false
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
    "CallAnalysis",
    callAnalysisSchema
);