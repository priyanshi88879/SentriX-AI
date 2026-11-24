const mongoose = require("mongoose");

const behaviorAnalysisSchema = new mongoose.Schema(
    {
        phoneNumber: {
            type: String,
            required: true,
            trim: true
        },

        totalCalls: {
            type: Number,
            default: 0
        },

        missedCalls: {
            type: Number,
            default: 0
        },

        shortCalls: {
            type: Number,
            default: 0
        },

        repeatedCalls: {
            type: Number,
            default: 0
        },

        spamReports: {
            type: Number,
            default: 0
        },

        fraudReports: {
            type: Number,
            default: 0
        },

        behaviorRiskScore: {
            type: Number,
            default: 0
        },

        behaviorRiskLevel: {
            type: String,
            enum: ["LOW", "MEDIUM", "HIGH", "UNKNOWN"],
            default: "UNKNOWN"
        },

        behaviorReasons: {
            type: [String],
            default: []
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model(
    "BehaviorAnalysis",
    behaviorAnalysisSchema
);