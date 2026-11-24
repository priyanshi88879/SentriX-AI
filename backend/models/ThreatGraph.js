const mongoose = require("mongoose");

const threatGraphSchema = new mongoose.Schema(
    {
        phoneNumber: {
            type: String,
            required: true,
            unique: true,
            trim: true
        },

        nodes: {
            type: [
                {
                    _id: false,
                    id: {
                        type: String,
                        required: true
                    },
                    type: {
                        type: String,
                        required: true
                    },
                    label: {
                        type: String,
                        required: true
                    }
                }
            ],
            default: []
        },

        relationships: {
            type: [
                {
                    _id: false,
                    source: {
                        type: String,
                        required: true
                    },
                    target: {
                        type: String,
                        required: true
                    },
                    relation: {
                        type: String,
                        required: true
                    }
                }
            ],
            default: []
        },

        graphRiskScore: {
            type: Number,
            default: 0
        },

        graphRiskLevel: {
            type: String,
            enum: ["LOW", "MEDIUM", "HIGH", "UNKNOWN"],
            default: "UNKNOWN"
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model(
    "ThreatGraph",
    threatGraphSchema
);