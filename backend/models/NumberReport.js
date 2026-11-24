const mongoose = require("mongoose");

const numberReportSchema = new mongoose.Schema(
    {
        phoneNumber: {
            type: String,
            required: true,
            unique: true,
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

        totalReports: {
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
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("NumberReport", numberReportSchema);