const mongoose = require("mongoose");

const riskHistorySchema = new mongoose.Schema(
    {
        phoneNumber: {
            type: String,
            required: true,
            trim: true
        },

        riskScore: {
            type: Number,
            default: 0
        },

        riskLevel: {
            type: String,
            enum: ["LOW", "MEDIUM", "HIGH", "UNKNOWN"],
            default: "UNKNOWN"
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

        reasons: {
            type: [String],
            default: []
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model(
    "RiskHistory",
    riskHistorySchema
);