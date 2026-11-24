const mongoose = require("mongoose");

const crossChannelAnalysisSchema = new mongoose.Schema(
    {
        phoneNumber: {
            type: String,
            required: true,
            unique: true,
            trim: true
        },

        channelsDetected: {
            type: [String],
            default: []
        },

        callActivity: {
            type: Number,
            default: 0
        },

        smsActivity: {
            type: Number,
            default: 0
        },

        urlActivity: {
            type: Number,
            default: 0
        },

        communityReports: {
            type: Number,
            default: 0
        },

        correlationScore: {
            type: Number,
            default: 0
        },

        correlationLevel: {
            type: String,
            enum: ["LOW", "MEDIUM", "HIGH", "UNKNOWN"],
            default: "UNKNOWN"
        },

        correlationReasons: {
            type: [String],
            default: []
        },

        threatPattern: {
            type: String,
            default: "NO_CORRELATED_THREAT"
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model(
    "CrossChannelAnalysis",
    crossChannelAnalysisSchema
);