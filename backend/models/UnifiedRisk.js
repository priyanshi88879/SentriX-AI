const mongoose = require("mongoose");

const unifiedRiskSchema = new mongoose.Schema(
    {
        phoneNumber: {
            type: String,
            required: true,
            unique: true,
            trim: true
        },

        callRiskScore: {
            type: Number,
            default: 0
        },

        messageRiskScore: {
            type: Number,
            default: 0
        },

        communityRiskScore: {
            type: Number,
            default: 0
        },

        behaviorRiskScore: {
            type: Number,
            default: 0
        },

        unifiedRiskScore: {
            type: Number,
            default: 0
        },

        riskLevel: {
            type: String,
            enum: ["LOW", "MEDIUM", "HIGH", "UNKNOWN"],
            default: "UNKNOWN"
        },

        riskReasons: {
            type: [String],
            default: []
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model(
    "UnifiedRisk",
    unifiedRiskSchema
);