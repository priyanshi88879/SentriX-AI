const mongoose = require("mongoose");

const urlAnalysisSchema = new mongoose.Schema(
    {
        url: {
            type: String,
            required: true,
            trim: true
        },

        domain: {
            type: String,
            required: true
        },

        protocol: {
            type: String,
            default: "unknown"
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

        threatType: {
            type: String,
            default: "NORMAL"
        },

        indicators: {
            type: [String],
            default: []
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
    "URLAnalysis",
    urlAnalysisSchema
);